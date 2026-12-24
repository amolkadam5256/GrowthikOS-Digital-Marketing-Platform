"""Phase 6 – Onboarding CRUD operations."""

from __future__ import annotations

import secrets
from datetime import datetime, timezone
from typing import Any

from sqlalchemy import select, delete, update
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.identity.models import Invitation
from app.modules.onboarding.models import (
    DashboardLayout,
    FavouriteModule,
    GuidedTour,
    OnboardingProgress,
    PinnedModule,
    RecentModule,
    SetupChecklist,
    TeamInvitation,
    WorkspaceTemplate,
)
from app.modules.organizations.models import Organization, OrganizationMember, OrganizationModule
from app.modules.users.models import User


# ─── Onboarding Progress ─────────────────────────────────────────────────────

async def get_progress(db: AsyncSession, user_id: int) -> OnboardingProgress | None:
    result = await db.execute(
        select(OnboardingProgress).where(OnboardingProgress.user_id == user_id)
    )
    return result.scalars().first()


async def create_progress(db: AsyncSession, user_id: int, org_id: int | None = None) -> OnboardingProgress:
    # Two requests can arrive together on the first page load, so keep whichever row came first.
    await db.execute(
        insert(OnboardingProgress).values(user_id=user_id, org_id=org_id).on_conflict_do_nothing(index_elements=["user_id"])
    )
    return await get_progress(db, user_id)


async def update_progress(
    db: AsyncSession,
    user_id: int,
    **kwargs: Any,
) -> OnboardingProgress | None:
    progress = await get_progress(db, user_id)
    if not progress:
        return None
    for key, value in kwargs.items():
        if value is not None and hasattr(progress, key):
            setattr(progress, key, value)
    # Recalculate progress percentage
    flags = dict(progress.step_flags or {})  # a new dict, or the change is not saved
    total_steps = 8
    completed = sum(1 for v in flags.values() if v)
    progress.progress_pct = round((completed / total_steps) * 100, 1)
    if progress.progress_pct >= 100:
        progress.is_completed = True
        progress.completed_at = datetime.now(timezone.utc)
    await db.flush()
    return progress


async def advance_step(db: AsyncSession, user_id: int, step: int, completed: bool = True) -> OnboardingProgress | None:
    progress = await get_progress(db, user_id)
    if not progress:
        return None
    progress.current_step = step
    flags = dict(progress.step_flags or {})  # a new dict, or the change is not saved
    step_names = ["welcome", "org_setup", "workspace", "team_invite", "module_selection", "config", "sample_data", "tour"]
    if 0 <= step - 1 < len(step_names):
        flags[step_names[step - 1]] = completed
    progress.step_flags = flags
    total_steps = len(step_names)
    progress.progress_pct = round((sum(1 for v in flags.values() if v) / total_steps) * 100, 1)
    if progress.progress_pct >= 100:
        progress.is_completed = True
        progress.completed_at = datetime.now(timezone.utc)
    await db.flush()
    return progress


# ─── Setup Checklist ─────────────────────────────────────────────────────────

DEFAULT_CHECKLIST = [
    ("complete_profile", "Complete your profile", "Add your name, photo, and job title", 1),
    ("verify_email", "Verify your email", "Confirm your email address", 2),
    ("invite_team", "Invite your team", "Add team members to your workspace", 3),
    ("connect_module", "Connect your first module", "Enable a module like WhatsApp or Email", 4),
    ("upload_logo", "Upload your logo", "Add your organization branding logo", 5),
    ("configure_branding", "Configure branding", "Set your primary color and brand settings", 6),
    ("finish_setup", "Finish setup", "Complete all onboarding steps", 7),
]


async def init_checklist(db: AsyncSession, user_id: int, org_id: int | None = None) -> list[SetupChecklist]:
    """Create default checklist items for a new user."""
    # Two requests can arrive together on the first page load: the second waits here, then finds the items.
    await db.execute(select(User.id).where(User.id == user_id).with_for_update())
    existing = await get_checklist(db, user_id)
    if existing:
        return existing
    items = []
    for key, label, description, sort_order in DEFAULT_CHECKLIST:
        item = SetupChecklist(
            user_id=user_id,
            org_id=org_id,
            key=key,
            label=label,
            description=description,
            sort_order=sort_order,
        )
        db.add(item)
        items.append(item)
    await db.flush()
    return items


async def get_checklist(db: AsyncSession, user_id: int) -> list[SetupChecklist]:
    result = await db.execute(
        select(SetupChecklist)
        .where(SetupChecklist.user_id == user_id)
        .order_by(SetupChecklist.sort_order)
    )
    return list(result.scalars().all())


async def tick_finished_items(db: AsyncSession, user: User, items: list[SetupChecklist]) -> None:
    """Tick what the user has really done, wherever in the app they did it."""
    result = await db.execute(
        select(Organization)
        .join(OrganizationMember, OrganizationMember.org_id == Organization.id)
        .where(OrganizationMember.user_id == user.id)
        .order_by(OrganizationMember.id)
        .limit(1)
    )
    org = result.scalars().first()
    progress = await get_progress(db, user.id)

    async def org_has(model, *conditions) -> bool:
        query = select(model.id).where(model.org_id == (org.id if org else None), *conditions).limit(1)
        return (await db.execute(query)).first() is not None

    done = {
        "complete_profile": bool(user.name and user.job_title),
        "verify_email": user.email_verified,
        "invite_team": await org_has(Invitation),
        "connect_module": await org_has(OrganizationModule, OrganizationModule.is_enabled),
        "upload_logo": bool(org and org.logo_url),
        "configure_branding": bool(org and org.branding),
        "finish_setup": bool(progress and progress.is_completed),
    }
    for item in items:
        if done.get(item.key) and not item.is_done:
            item.is_done = True
            item.completed_at = datetime.now(timezone.utc)
    await db.flush()


async def update_checklist_item(db: AsyncSession, user_id: int, key: str, is_done: bool) -> SetupChecklist | None:
    result = await db.execute(
        select(SetupChecklist).where(
            SetupChecklist.user_id == user_id,
            SetupChecklist.key == key,
        )
    )
    item = result.scalars().first()
    if not item:
        return None
    item.is_done = is_done
    item.completed_at = datetime.now(timezone.utc) if is_done else None
    await db.flush()
    return item


async def batch_update_checklist(db: AsyncSession, user_id: int, items: list[dict]) -> list[SetupChecklist]:
    results = []
    for item_data in items:
        item = await update_checklist_item(db, user_id, item_data["key"], item_data["is_done"])
        if item:
            results.append(item)
    return results


# ─── Dashboard Layout ────────────────────────────────────────────────────────

async def get_layouts(db: AsyncSession, user_id: int) -> list[DashboardLayout]:
    result = await db.execute(
        select(DashboardLayout).where(DashboardLayout.user_id == user_id)
    )
    return list(result.scalars().all())


async def create_layout(db: AsyncSession, user_id: int, name: str = "Default", widgets: list | None = None) -> DashboardLayout:
    layout = DashboardLayout(user_id=user_id, name=name, widgets=widgets)
    db.add(layout)
    await db.flush()
    return layout


async def update_layout(db: AsyncSession, layout_id: int, user_id: int, **kwargs) -> DashboardLayout | None:
    result = await db.execute(
        select(DashboardLayout).where(
            DashboardLayout.id == layout_id,
            DashboardLayout.user_id == user_id,
        )
    )
    layout = result.scalars().first()
    if not layout:
        return None
    for key, value in kwargs.items():
        if value is not None and hasattr(layout, key):
            setattr(layout, key, value)
    await db.flush()
    return layout


async def delete_layout(db: AsyncSession, layout_id: int, user_id: int) -> bool:
    result = await db.execute(
        delete(DashboardLayout).where(
            DashboardLayout.id == layout_id,
            DashboardLayout.user_id == user_id,
        )
    )
    return result.rowcount > 0


# ─── Pinned Modules ──────────────────────────────────────────────────────────

async def get_pinned_modules(db: AsyncSession, user_id: int) -> list[PinnedModule]:
    result = await db.execute(
        select(PinnedModule)
        .where(PinnedModule.user_id == user_id)
        .order_by(PinnedModule.sort_order)
    )
    return list(result.scalars().all())


async def set_pinned_modules(db: AsyncSession, user_id: int, slugs: list[str]) -> list[PinnedModule]:
    """Replace all pinned modules with the given list."""
    await db.execute(delete(PinnedModule).where(PinnedModule.user_id == user_id))
    pinned = []
    for idx, slug in enumerate(slugs):
        p = PinnedModule(user_id=user_id, module_slug=slug, sort_order=idx)
        db.add(p)
        pinned.append(p)
    await db.flush()
    return pinned


# ─── Favourite Modules ───────────────────────────────────────────────────────

async def get_favourite_modules(db: AsyncSession, user_id: int) -> list[FavouriteModule]:
    result = await db.execute(
        select(FavouriteModule).where(FavouriteModule.user_id == user_id)
    )
    return list(result.scalars().all())


async def add_favourite(db: AsyncSession, user_id: int, module_slug: str) -> FavouriteModule:
    fav = FavouriteModule(user_id=user_id, module_slug=module_slug)
    db.add(fav)
    await db.flush()
    return fav


async def remove_favourite(db: AsyncSession, user_id: int, module_slug: str) -> bool:
    result = await db.execute(
        delete(FavouriteModule).where(
            FavouriteModule.user_id == user_id,
            FavouriteModule.module_slug == module_slug,
        )
    )
    return result.rowcount > 0


# ─── Recent Modules ──────────────────────────────────────────────────────────

async def get_recent_modules(db: AsyncSession, user_id: int, limit: int = 10) -> list[RecentModule]:
    result = await db.execute(
        select(RecentModule)
        .where(RecentModule.user_id == user_id)
        .order_by(RecentModule.accessed_at.desc())
        .limit(limit)
    )
    return list(result.scalars().all())


async def record_recent_module(db: AsyncSession, user_id: int, module_slug: str) -> RecentModule:
    """Record or update a module access."""
    result = await db.execute(
        select(RecentModule).where(
            RecentModule.user_id == user_id,
            RecentModule.module_slug == module_slug,
        )
    )
    existing = result.scalars().first()
    if existing:
        existing.accessed_at = datetime.now(timezone.utc)
        await db.flush()
        return existing
    rec = RecentModule(user_id=user_id, module_slug=module_slug)
    db.add(rec)
    await db.flush()
    return rec


# ─── Guided Tours ────────────────────────────────────────────────────────────

async def get_tours(db: AsyncSession, user_id: int) -> list[GuidedTour]:
    result = await db.execute(
        select(GuidedTour).where(GuidedTour.user_id == user_id)
    )
    return list(result.scalars().all())


async def create_tour(db: AsyncSession, user_id: int, tour_key: str) -> GuidedTour:
    tour = GuidedTour(user_id=user_id, tour_key=tour_key)
    db.add(tour)
    await db.flush()
    return tour


async def update_tour(db: AsyncSession, user_id: int, tour_key: str, **kwargs) -> GuidedTour | None:
    result = await db.execute(
        select(GuidedTour).where(
            GuidedTour.user_id == user_id,
            GuidedTour.tour_key == tour_key,
        )
    )
    tour = result.scalars().first()
    if not tour:
        return None
    for key, value in kwargs.items():
        if value is not None and hasattr(tour, key):
            setattr(tour, key, value)
    if kwargs.get("is_completed"):
        tour.completed_at = datetime.now(timezone.utc)
    await db.flush()
    return tour


# ─── Workspace Templates ─────────────────────────────────────────────────────

async def get_templates(db: AsyncSession) -> list[WorkspaceTemplate]:
    result = await db.execute(
        select(WorkspaceTemplate).where(WorkspaceTemplate.is_active == True)
    )
    return list(result.scalars().all())


# ─── Team Invitations ────────────────────────────────────────────────────────

async def get_invitations(db: AsyncSession, org_id: int) -> list[TeamInvitation]:
    result = await db.execute(
        select(TeamInvitation)
        .where(TeamInvitation.org_id == org_id)
        .order_by(TeamInvitation.sent_at.desc())
    )
    return list(result.scalars().all())


async def create_invitation(
    db: AsyncSession,
    org_id: int,
    invited_by: int,
    email: str,
    role: str = "member",
) -> TeamInvitation:
    token = secrets.token_urlsafe(32)
    inv = TeamInvitation(
        org_id=org_id,
        invited_by=invited_by,
        email=email,
        role=role,
        token=token,
    )
    db.add(inv)
    await db.flush()
    return inv


async def bulk_create_invitations(
    db: AsyncSession,
    org_id: int,
    invited_by: int,
    invitations: list[dict],
) -> list[TeamInvitation]:
    results = []
    for inv_data in invitations:
        inv = await create_invitation(db, org_id, invited_by, inv_data["email"], inv_data.get("role", "member"))
        results.append(inv)
    return results


async def cancel_invitation(db: AsyncSession, invitation_id: int, org_id: int) -> TeamInvitation | None:
    result = await db.execute(
        select(TeamInvitation).where(
            TeamInvitation.id == invitation_id,
            TeamInvitation.org_id == org_id,
            TeamInvitation.status == "pending",
        )
    )
    inv = result.scalars().first()
    if not inv:
        return None
    inv.status = "cancelled"
    inv.cancelled_at = datetime.now(timezone.utc)
    await db.flush()
    return inv


async def resend_invitation(db: AsyncSession, invitation_id: int, org_id: int) -> TeamInvitation | None:
    result = await db.execute(
        select(TeamInvitation).where(
            TeamInvitation.id == invitation_id,
            TeamInvitation.org_id == org_id,
        )
    )
    inv = result.scalars().first()
    if not inv or inv.status != "pending":
        return None
    inv.token = secrets.token_urlsafe(32)
    inv.sent_at = datetime.now(timezone.utc)
    await db.flush()
    return inv
