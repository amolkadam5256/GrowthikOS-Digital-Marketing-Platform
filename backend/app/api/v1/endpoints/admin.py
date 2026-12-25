"""Growthik staff area: customers, organizations, sub-admins and the platform activity log.

Every route names the platform permission it needs. Only a super admin can
create sub-admins, and sub-admins can never touch other staff.
"""

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core import mailer
from app.core.client import client_ip
from app.core.dependencies import (
    get_current_active_superuser,
    get_current_active_user,
    platform_permissions,
    require_platform,
)
from app.core.permissions import PLATFORM_PERMISSIONS
from app.core.mail_log import EmailDelivery, masked
from app.database import get_db
from app.modules.billing.entitlements import _usable
from app.modules.billing.models import BillingPlan, Subscription
from app.modules.identity import crud
from app.modules.identity.models import AuditLog, PlatformStaff, UserSession
from app.modules.identity.schemas import AuditLogResponse, StaffResponse, StaffUpdate, StatusUpdate
from app.modules.organizations.crud import list_modules, update_organization_module
from app.modules.organizations.models import Organization, OrganizationMember
from app.modules.organizations.schemas import ModuleInDB, OrganizationModuleUpdate
from app.modules.users.models import User
from app.utils.helpers import get_utc_now

router = APIRouter()


@router.get("/me")
async def my_platform_access(user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db)):
    """Which parts of the staff area the signed-in person may open."""
    return {"is_superuser": user.is_superuser, "permissions": sorted(await platform_permissions(db, user))}


@router.get("/overview")
async def overview(user: User = Depends(require_platform("organizations.read")), db: AsyncSession = Depends(get_db)):
    now = get_utc_now()
    count = select(func.count())
    numbers = {
        "users": count.select_from(User),
        "suspended_users": count.select_from(User).where(User.status == "suspended"),
        "organizations": count.select_from(Organization).where(Organization.status == "active"),
        "signed_in_now": select(func.count(func.distinct(UserSession.user_id))).where(
            UserSession.is_active.is_(True), UserSession.expires_at > now,
        ),
    }
    result = {name: (await db.execute(query)).scalar_one() for name, query in numbers.items()}
    plans = await db.execute(
        select(BillingPlan.name, func.count(func.distinct(Subscription.org_id)))
        .join(Subscription, Subscription.plan_id == BillingPlan.id).where(_usable(now)).group_by(BillingPlan.name)
    )
    result["plans"] = [{"name": name, "organizations": number} for name, number in plans]
    return result


# ── Customers ───────────────────────────────────────────────────────────────
def _search(query, text: str | None, *columns):
    if not text:
        return query
    text = text.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
    return query.where(or_(*(column.ilike(f"%{text}%", escape="\\") for column in columns)))


@router.get("/users")
async def list_users(
    q: str | None = Query(default=None, max_length=100),
    limit: int = Query(default=50, ge=1, le=100), offset: int = Query(default=0, ge=0, le=1_000_000),
    _: User = Depends(require_platform("users.read")), db: AsyncSession = Depends(get_db),
):
    base = _search(select(User), q, User.email, User.name, User.phone)
    total = (await db.execute(select(func.count()).select_from(base.subquery()))).scalar_one()
    rows = (await db.execute(base.order_by(User.id.desc()).limit(limit).offset(offset))).scalars()
    return {"total": total, "items": [
        {"id": u.id, "name": u.name, "email": u.email, "phone": u.phone, "status": u.status, "is_superuser": u.is_superuser,
         "email_verified": u.email_verified, "last_login": u.last_login, "created_at": u.created_at}
        for u in rows
    ]}


@router.patch("/users/{user_id}/status")
async def set_user_status(
    user_id: int, body: StatusUpdate, request: Request,
    actor: User = Depends(require_platform("users.manage")), db: AsyncSession = Depends(get_db),
):
    """Suspend a customer (which signs them out everywhere) or let them back in."""
    target = await db.get(User, user_id)
    if target is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "User not found")
    if target.id == actor.id or target.is_superuser:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "This account cannot be suspended here.")
    if not actor.is_superuser and await db.get(PlatformStaff, target.id):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Only a super admin can change other staff.")
    target.status = body.status
    if body.status == "suspended":
        await crud.end_all_sessions(db, target.id)
    await crud.create_audit_log(
        db, user_id=actor.id, action=f"admin.user_{body.status}", resource_type="user", resource_id=target.id,
        description=f"User {target.id} set to {body.status}", ip_address=client_ip(request),
    )
    return {"id": target.id, "status": body.status}


# ── Organizations ───────────────────────────────────────────────────────────
@router.get("/organizations")
async def list_all_organizations(
    q: str | None = Query(default=None, max_length=100),
    limit: int = Query(default=50, ge=1, le=100), offset: int = Query(default=0, ge=0, le=1_000_000),
    _: User = Depends(require_platform("organizations.read")), db: AsyncSession = Depends(get_db),
):
    base = _search(select(Organization), q, Organization.name, Organization.domain)
    total = (await db.execute(select(func.count()).select_from(base.subquery()))).scalar_one()
    orgs = (await db.execute(base.order_by(Organization.id.desc()).limit(limit).offset(offset))).scalars().all()
    ids = [o.id for o in orgs]
    people = dict((await db.execute(
        select(OrganizationMember.org_id, func.count())
        .where(OrganizationMember.org_id.in_(ids), OrganizationMember.status == "active").group_by(OrganizationMember.org_id)
    )).tuples().all())
    plans: dict[int, BillingPlan] = {}
    for org_id, plan in (await db.execute(
        select(Subscription.org_id, BillingPlan).join(BillingPlan, BillingPlan.id == Subscription.plan_id)
        .where(Subscription.org_id.in_(ids), _usable(get_utc_now())).order_by(BillingPlan.price_monthly)
    )).tuples():
        plans[org_id] = plan
    return {"total": total, "items": [
        {"id": o.id, "name": o.name, "status": o.status, "people": people.get(o.id, 0),
         "plan": plans[o.id].name if o.id in plans else "Free",
         "seats": plans[o.id].max_users if o.id in plans else 1, "created_at": o.created_at}
        for o in orgs
    ]}


@router.patch("/organizations/{org_id}/status")
async def set_organization_status(
    org_id: int, body: StatusUpdate, request: Request,
    actor: User = Depends(require_platform("organizations.manage")), db: AsyncSession = Depends(get_db),
):
    org = await db.get(Organization, org_id)
    if org is None or org.status == "deleted":
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Organization not found")
    org.status = body.status
    await crud.create_audit_log(
        db, user_id=actor.id, org_id=org_id, action=f"admin.organization_{body.status}",
        description=f"Organization {org_id} set to {body.status}", ip_address=client_ip(request),
    )
    return {"id": org_id, "status": body.status}


@router.get("/modules", response_model=list[ModuleInDB])
async def get_modules(_: User = Depends(require_platform("organizations.read")), db: AsyncSession = Depends(get_db)):
    return await list_modules(db)


@router.patch("/organizations/{org_id}/modules/{module_id}")
async def patch_org_module(
    org_id: int, module_id: int, payload: OrganizationModuleUpdate,
    _: User = Depends(require_platform("organizations.manage")), db: AsyncSession = Depends(get_db),
):
    org_module = await update_organization_module(
        db, org_id, module_id, is_enabled=payload.is_enabled, usage_limit=payload.usage_limit, usage_current=payload.usage_current,
    )
    if org_module is None:
        raise HTTPException(status_code=404, detail="Organization module not found")
    return org_module


# ── Sub-admins ──────────────────────────────────────────────────────────────
@router.get("/staff/permissions")
async def staff_permissions(_: User = Depends(get_current_active_superuser)):
    return [{"slug": slug, "description": text} for slug, text in PLATFORM_PERMISSIONS.items()]


@router.get("/staff", response_model=list[StaffResponse])
async def list_staff(_: User = Depends(get_current_active_superuser), db: AsyncSession = Depends(get_db)):
    supers = (await db.execute(select(User).where(User.is_superuser.is_(True)).order_by(User.id))).scalars()
    staff = await db.execute(
        select(User, PlatformStaff).join(PlatformStaff, PlatformStaff.user_id == User.id)
        .where(User.is_superuser.is_(False)).order_by(User.id)
    )
    return [
        StaffResponse(user_id=u.id, email=u.email, name=u.name, is_superuser=True, permissions=list(PLATFORM_PERMISSIONS))
        for u in supers
    ] + [StaffResponse(user_id=u.id, email=u.email, name=u.name, permissions=s.permissions) for u, s in staff.tuples()]


@router.put("/staff", response_model=StaffResponse)
async def save_staff(
    body: StaffUpdate, request: Request, actor: User = Depends(get_current_active_superuser), db: AsyncSession = Depends(get_db),
):
    """Make an existing, confirmed account a sub-admin, or change what it may do."""
    user = await crud.get_user_by_email(db, body.email)
    if user is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No account uses this email. Ask the person to sign up first.")
    if not user.email_verified:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "This person must confirm their email address first.")
    if user.is_superuser:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "This person is already a super admin.")
    permissions = sorted(set(body.permissions))
    staff = await db.get(PlatformStaff, user.id)
    if staff:
        staff.permissions = permissions
    else:
        db.add(PlatformStaff(user_id=user.id, permissions=permissions, granted_by=actor.id))
    await crud.create_audit_log(
        db, user_id=actor.id, action="admin.staff_saved", resource_type="user", resource_id=user.id,
        description=f"Sub-admin {user.id}: {', '.join(permissions)}", ip_address=client_ip(request),
    )
    return StaffResponse(user_id=user.id, email=user.email, name=user.name, permissions=permissions)


@router.delete("/staff/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_staff(
    user_id: int, request: Request, actor: User = Depends(get_current_active_superuser), db: AsyncSession = Depends(get_db),
):
    staff = await db.get(PlatformStaff, user_id)
    if staff is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Sub-admin not found")
    await db.delete(staff)
    await crud.create_audit_log(
        db, user_id=actor.id, action="admin.staff_removed", resource_type="user", resource_id=user_id,
        description=f"Sub-admin {user_id} removed", ip_address=client_ip(request),
    )


# ── Email ───────────────────────────────────────────────────────────────────
@router.get("/email")
async def email_status(_: User = Depends(get_current_active_superuser), db: AsyncSession = Depends(get_db)):
    """Is email connected, and what happened to the latest ones. The password is never returned."""
    rows = await db.execute(select(EmailDelivery).order_by(EmailDelivery.id.desc()).limit(30))
    return {
        "configured": mailer.email_is_configured(),
        "sender": mailer.settings.EMAIL_FROM,
        "admins": [masked(one) for one in mailer.admin_addresses()],
        "deliveries": [
            {"id": r.id, "kind": r.kind, "recipient": r.recipient, "status": r.status, "reason": r.reason, "created_at": r.created_at}
            for r in rows.scalars()
        ],
    }


@router.post("/email/test")
async def test_email(
    request: Request, actor: User = Depends(get_current_active_superuser), db: AsyncSession = Depends(get_db),
):
    """Only to the address of the person who asks, so it cannot be used to write to others."""
    if not mailer.email_is_configured():
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Email is not connected yet.")
    if not actor.email:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Your account has no email address.")
    if not await mailer.send("test", mailer.test_message(actor.email)):
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, "The mail server did not accept the email.")
    await crud.create_audit_log(db, user_id=actor.id, action="admin.email_test", description="Test email sent", ip_address=client_ip(request))
    return {"message": "Sent"}


@router.get("/audit-logs", response_model=list[AuditLogResponse])
async def platform_audit_logs(
    limit: int = Query(default=50, ge=1, le=200), offset: int = Query(default=0, ge=0, le=1_000_000),
    _: User = Depends(require_platform("audit.read")), db: AsyncSession = Depends(get_db),
):
    rows = await db.execute(select(AuditLog).order_by(AuditLog.id.desc()).limit(limit).offset(offset))
    return [AuditLogResponse.model_validate(row) for row in rows.scalars()]
