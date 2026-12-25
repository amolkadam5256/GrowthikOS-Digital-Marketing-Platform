"""What an organization's plan allows, and who holds one of its seats."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status
from sqlalchemy import case, func, or_, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.billing.models import BillingPlan, Subscription, UsageLog
from app.modules.identity.models import Invitation
from app.modules.organizations.models import Organization, OrganizationMember, Workspace
from app.modules.users.models import User
from app.modules.whatsapp.models import WhatsAppContact

GRACE = timedelta(days=3)


@dataclass(frozen=True)
class Limits:
    plan: str = "Free"
    users: int = 1
    devices: int = 1
    workspaces: int = 1
    organizations: int = 1
    contacts: int = 1000
    messages: int = 500


FREE = Limits()


def _usable(now: datetime):
    """Subscriptions that count right now. Paid time that was cancelled runs to its end."""
    free_plan = (BillingPlan.price_monthly <= 0) & (BillingPlan.price_yearly <= 0)
    return or_(
        Subscription.status.in_(("active", "past_due", "grace_period"))
        & or_(free_plan, Subscription.current_period_end > now - GRACE),
        (Subscription.status == "trialing") & (Subscription.trial_end > now),
        (Subscription.status == "canceled") & or_(Subscription.paid_until > now, Subscription.trial_end > now),
    )


async def _limits_for(db: AsyncSession, org_ids) -> list[Limits]:
    result = await db.execute(
        select(BillingPlan)
        .join(Subscription, Subscription.plan_id == BillingPlan.id)
        .where(Subscription.org_id.in_(org_ids), _usable(datetime.now(timezone.utc)))
        .order_by(BillingPlan.price_monthly.desc())
    )
    return [
        Limits(p.name, max(1, p.max_users or 1), max(1, p.max_devices_per_user or 1),
               max(1, p.max_workspaces or 1), max(1, p.max_organizations or 1),
               max(1, p.crm_contacts_limit or 1), max(0, p.whatsapp_limit or 0))
        for p in result.scalars()
    ]


async def org_limits(db: AsyncSession, org_id: int) -> Limits:
    plans = await _limits_for(db, [org_id])
    return plans[0] if plans else FREE


async def user_limits(db: AsyncSession, user_id: int) -> Limits:
    """Best plan among the organizations a person works in."""
    mine = await db.execute(
        select(OrganizationMember)
        .join(Organization, Organization.id == OrganizationMember.org_id)
        .where(
            OrganizationMember.user_id == user_id, OrganizationMember.status == "active", Organization.status == "active",
        )
    )
    best = FREE
    for member in mine.scalars().all():
        limits = await org_limits(db, member.org_id)
        if limits.devices > best.devices and await has_seat(db, member, limits):
            best = limits
    return best


async def owned_organization_limit(db: AsyncSession, user_id: int) -> tuple[int, int]:
    """(organizations owned, how many are allowed)."""
    owned = (await db.execute(
        select(OrganizationMember.org_id)
        .join(Organization, Organization.id == OrganizationMember.org_id)
        .where(OrganizationMember.user_id == user_id, OrganizationMember.role == "owner", Organization.status != "deleted")
    )).scalars().all()
    plans = await _limits_for(db, owned) if owned else []
    return len(owned), max((p.organizations for p in plans), default=FREE.organizations)


async def lock_user(db: AsyncSession, user_id: int) -> None:
    """Several requests of one person must not each pass the same check."""
    await db.execute(select(User.id).where(User.id == user_id).with_for_update())


async def ensure_can_receive(db: AsyncSession, org_id: int, new_owner: int) -> None:
    """Ownership must not become a way to collect organizations beyond the plan.

    Everybody gets an own organization at signup, so one more than the plan allows is fine.
    """
    await lock_user(db, new_owner)
    owned, allowed = await owned_organization_limit(db, new_owner)
    allowed = max(allowed, (await org_limits(db, org_id)).organizations)
    if owned > allowed:
        raise HTTPException(
            status.HTTP_402_PAYMENT_REQUIRED, "This person already owns as many organizations as their plan allows.",
        )


# ── Seats ───────────────────────────────────────────────────────────────────
async def lock_org(db: AsyncSession, org_id: int) -> None:
    """Two people must not take the last seat at the same moment."""
    await db.execute(select(Organization.id).where(Organization.id == org_id).with_for_update())


async def seats_used(db: AsyncSession, org_id: int) -> int:
    result = await db.execute(select(func.count()).select_from(OrganizationMember).where(
        OrganizationMember.org_id == org_id, OrganizationMember.status == "active",
    ))
    return result.scalar_one()


async def seats_invited(db: AsyncSession, org_id: int) -> int:
    result = await db.execute(select(func.count(func.distinct(func.lower(Invitation.email)))).where(
        Invitation.org_id == org_id, Invitation.status == "pending", Invitation.expires_at > datetime.now(timezone.utc),
    ))
    return result.scalar_one()


async def ensure_seats(db: AsyncSession, org_id: int, new: int, count_invited: bool = True) -> None:
    """Stop unless the plan has room for ``new`` more people."""
    await lock_org(db, org_id)
    limits = await org_limits(db, org_id)
    used = await seats_used(db, org_id)
    if count_invited:
        used += await seats_invited(db, org_id)
    if used + new > limits.users:
        people = "1 person" if limits.users == 1 else f"{limits.users} people"
        raise HTTPException(
            status.HTTP_402_PAYMENT_REQUIRED,
            f"The {limits.plan} plan is for {people}. Upgrade the plan to add more.",
        )


async def has_seat(db: AsyncSession, member: OrganizationMember, limits: Limits | None = None) -> bool:
    """After a downgrade only the first people keep access: the owner, then by joining order."""
    if member.role == "owner":
        return True
    limits = limits or await org_limits(db, member.org_id)
    is_owner = case((OrganizationMember.role == "owner", 0), else_=1)
    kept = await db.execute(
        select(OrganizationMember.id)
        .where(OrganizationMember.org_id == member.org_id, OrganizationMember.status == "active")
        .order_by(is_owner, OrganizationMember.id)
        .limit(limits.users)
    )
    return member.id in set(kept.scalars())


async def ensure_workspace_room(db: AsyncSession, org_id: int) -> None:
    await lock_org(db, org_id)
    limits = await org_limits(db, org_id)
    count = (await db.execute(select(func.count()).select_from(Workspace).where(
        Workspace.org_id == org_id, Workspace.status == "active",
    ))).scalar_one()
    if count >= limits.workspaces:
        raise HTTPException(
            status.HTTP_402_PAYMENT_REQUIRED,
            f"The {limits.plan} plan includes {limits.workspaces} workspace(s). Upgrade the plan to add more.",
        )


async def contact_room(db: AsyncSession, org_id: int) -> int:
    """How many more contacts the plan allows. Keeps the organization locked until the end of the request."""
    await lock_org(db, org_id)
    limits = await org_limits(db, org_id)
    used = (await db.execute(
        select(func.count()).select_from(WhatsAppContact).where(WhatsAppContact.org_id == org_id)
    )).scalar_one()
    return max(0, limits.contacts - used)


# ── WhatsApp messages of this month ─────────────────────────────────────────
MESSAGES = "whatsapp_messages"


def _this_month(org_id: int) -> tuple:
    start = datetime.now(timezone.utc).replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    return start, (
        UsageLog.org_id == org_id, UsageLog.metric == MESSAGES,
        UsageLog.period_start == start, UsageLog.period_type == "monthly",
    )


async def message_room(db: AsyncSession, org_id: int) -> int:
    """How many WhatsApp messages the plan still allows this month. Keeps the organization locked."""
    await lock_org(db, org_id)
    limits = await org_limits(db, org_id)
    _, row = _this_month(org_id)
    used = (await db.execute(select(func.coalesce(func.sum(UsageLog.quantity), 0)).where(*row))).scalar_one()
    return max(0, limits.messages - used)


async def take_messages(db: AsyncSession, org_id: int, number: int) -> None:
    """Count ``number`` messages before they are sent, or stop when the plan has no room for all of them."""
    room = await message_room(db, org_id)
    if number > room:
        raise HTTPException(
            status.HTTP_402_PAYMENT_REQUIRED,
            f"Your plan has {room} WhatsApp messages left this month. This needs {number}.",
        )
    start, row = _this_month(org_id)
    changed = await db.execute(update(UsageLog).where(*row).values(quantity=UsageLog.quantity + number))
    if not changed.rowcount:
        db.add(UsageLog(
            org_id=org_id, metric=MESSAGES, quantity=number, period_type="monthly",
            period_start=start, period_end=(start + timedelta(days=32)).replace(day=1),
        ))
        await db.flush()


async def give_back_messages(db: AsyncSession, org_id: int, number: int) -> None:
    """Messages that were counted but never reached anybody."""
    if number:
        _, row = _this_month(org_id)
        await db.execute(update(UsageLog).where(*row).values(quantity=func.greatest(UsageLog.quantity - number, 0)))
