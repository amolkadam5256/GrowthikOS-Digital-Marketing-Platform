"""Phase 6 – Onboarding API endpoints.

Routers:
  - /onboarding/progress      – Onboarding progress tracking
  - /onboarding/checklist     – Setup checklist management
  - /onboarding/wizard        – Wizard step submission
  - /onboarding/layout        – Dashboard layout personalization
  - /onboarding/modules       – Pinned/favourite/recent modules
  - /onboarding/tours         – Guided tour state
  - /onboarding/templates     – Workspace templates
  - /onboarding/invitations   – Team invitations
  - /onboarding/overview      – Full onboarding state
"""

from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_active_user
from app.database.session import get_db
from app.modules.onboarding import crud, schemas
from app.modules.users.models import User

router = APIRouter()


# ─── Progress ────────────────────────────────────────────────────────────────

@router.get("/progress", response_model=schemas.OnboardingProgressInDB)
async def get_my_progress(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get the current user's onboarding progress."""
    progress = await crud.get_progress(db, user.id)
    if not progress:
        progress = await crud.create_progress(db, user.id)
    return progress


@router.patch("/progress", response_model=schemas.OnboardingProgressInDB)
async def update_my_progress(
    data: schemas.OnboardingProgressUpdate,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update onboarding progress."""
    progress = await crud.update_progress(db, user.id, **data.model_dump(exclude_unset=True))
    if not progress:
        progress = await crud.create_progress(db, user.id)
        progress = await crud.update_progress(db, user.id, **data.model_dump(exclude_unset=True))
    return progress


@router.post("/progress/step", response_model=schemas.OnboardingProgressInDB)
async def advance_step(
    data: schemas.OnboardingStepUpdate,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Advance to a specific wizard step."""
    progress = await crud.get_progress(db, user.id)
    if not progress:
        progress = await crud.create_progress(db, user.id)
    return await crud.advance_step(db, user.id, data.step, data.completed)


# ─── Checklist ───────────────────────────────────────────────────────────────

@router.get("/checklist", response_model=list[schemas.SetupChecklistInDB])
async def get_my_checklist(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get the user's setup checklist."""
    items = await crud.get_checklist(db, user.id)
    if not items:
        items = await crud.init_checklist(db, user.id)
    await crud.tick_finished_items(db, user, items)
    return items


@router.patch("/checklist", response_model=list[schemas.SetupChecklistInDB])
async def batch_update_checklist(
    data: schemas.SetupChecklistBatchUpdate,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Batch update checklist items."""
    items_data = [{"key": i.key, "is_done": i.is_done} for i in data.items]
    return await crud.batch_update_checklist(db, user.id, items_data)


# ─── Wizard ──────────────────────────────────────────────────────────────────

@router.post("/wizard/org-setup", response_model=schemas.OnboardingProgressInDB)
async def wizard_org_setup(
    data: schemas.OrganizationSetupData,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Submit organization setup wizard step."""
    from app.modules.organizations.crud import get_or_create_default_organization
    from app.modules.organizations.models import Organization

    org = await get_or_create_default_organization(db, user.id, user.name)
    if data.name:
        org.name = data.name
    if data.timezone:
        org.timezone = data.timezone
    if data.locale:
        org.locale = data.language
    if data.logo_url:
        org.logo_url = data.logo_url
    if data.primary_color:
        branding = org.branding or {}
        branding["primary_color"] = data.primary_color
        org.branding = branding
    if data.business_type or data.industry or data.company_size or data.website:
        settings = org.settings or {}
        if data.business_type:
            settings["business_type"] = data.business_type
        if data.industry:
            settings["industry"] = data.industry
        if data.company_size:
            settings["company_size"] = data.company_size
        if data.website:
            settings["website"] = data.website
        if data.country:
            settings["country"] = data.country
        if data.currency:
            settings["currency"] = data.currency
        org.settings = settings

    await db.flush()
    progress = await crud.get_progress(db, user.id)
    if not progress:
        progress = await crud.create_progress(db, user.id, org.id)
    return await crud.advance_step(db, user.id, step=2, completed=True)


@router.post("/wizard/workspace", response_model=schemas.OnboardingProgressInDB)
async def wizard_workspace_setup(
    data: schemas.WorkspaceSetupData,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Submit workspace setup wizard step."""
    from app.modules.organizations.crud import get_or_create_default_organization
    from app.modules.organizations.models import Workspace

    org = await get_or_create_default_organization(db, user.id, user.name)
    workspace = Workspace(
        org_id=org.id,
        name=data.name,
        description=data.description,
        logo_url=data.logo_url,
        is_default=True,
        settings={"color": data.color} if data.color else None,
    )
    db.add(workspace)
    await db.flush()

    return await crud.advance_step(db, user.id, step=3, completed=True)


@router.post("/wizard/module-selection", response_model=schemas.OnboardingProgressInDB)
async def wizard_module_selection(
    data: schemas.ModuleSelectionData,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Submit module selection wizard step."""
    from app.modules.organizations.crud import get_or_create_default_organization, get_module_by_name
    from app.modules.organizations.models import OrganizationModule, Module

    org = await get_or_create_default_organization(db, user.id, user.name)
    for slug in data.selected_modules:
        module = await get_module_by_name(db, slug)
        if module:
            from sqlalchemy import select as sa_select
            result = await db.execute(
                sa_select(OrganizationModule).where(
                    OrganizationModule.org_id == org.id,
                    OrganizationModule.module_id == module.id,
                )
            )
            existing = result.scalars().first()
            if not existing:
                om = OrganizationModule(org_id=org.id, module_id=module.id, is_enabled=True)
                db.add(om)
    await db.flush()
    return await crud.advance_step(db, user.id, step=5, completed=True)


@router.post("/wizard/config", response_model=schemas.OnboardingProgressInDB)
async def wizard_initial_config(
    data: schemas.InitialConfigData,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Submit initial configuration wizard step."""
    from app.modules.organizations.crud import get_or_create_default_organization

    org = await get_or_create_default_organization(db, user.id, user.name)
    settings = org.settings or {}
    if data.date_format:
        settings["date_format"] = data.date_format
    if data.time_format:
        settings["time_format"] = data.time_format
    if data.theme:
        settings["theme"] = data.theme
    if data.default_dashboard:
        settings["default_dashboard"] = data.default_dashboard
    if data.notification_preferences:
        settings["notification_preferences"] = data.notification_preferences
    if data.business_hours:
        settings["business_hours"] = data.business_hours
    if data.brand_settings:
        branding = org.branding or {}
        branding.update(data.brand_settings)
        org.branding = branding
    org.settings = settings
    if data.language:
        user.language = data.language
    await db.flush()
    return await crud.advance_step(db, user.id, step=6, completed=True)


@router.post("/wizard/sample-data", response_model=schemas.OnboardingProgressInDB)
async def wizard_sample_data(
    data: schemas.SampleDataRequest,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Enable or skip sample data."""
    progress = await crud.get_progress(db, user.id)
    if not progress:
        progress = await crud.create_progress(db, user.id)
    if data.enable:
        from app.modules.organizations.crud import get_or_create_default_organization
        org = await get_or_create_default_organization(db, user.id, user.name)
        settings = org.settings or {}
        settings["sample_data_enabled"] = True
        settings["sample_data_categories"] = data.categories or ["contacts", "campaigns", "reports"]
        org.settings = settings
        await db.flush()
    return await crud.advance_step(db, user.id, step=7, completed=True)


# ─── Dashboard Layout ────────────────────────────────────────────────────────

@router.get("/layout", response_model=list[schemas.DashboardLayoutInDB])
async def get_my_layouts(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    return await crud.get_layouts(db, user.id)


@router.post("/layout", response_model=schemas.DashboardLayoutInDB, status_code=201)
async def create_my_layout(
    data: schemas.DashboardLayoutCreate,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    return await crud.create_layout(db, user.id, data.name, data.widgets)


@router.patch("/layout/{layout_id}", response_model=schemas.DashboardLayoutInDB)
async def update_my_layout(
    layout_id: int,
    data: schemas.DashboardLayoutUpdate,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    layout = await crud.update_layout(db, layout_id, user.id, **data.model_dump(exclude_unset=True))
    if not layout:
        raise HTTPException(status_code=404, detail="Layout not found")
    return layout


@router.delete("/layout/{layout_id}", status_code=204)
async def delete_my_layout(
    layout_id: int,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    deleted = await crud.delete_layout(db, layout_id, user.id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Layout not found")


# ─── Pinned / Favourite / Recent Modules ─────────────────────────────────────

@router.get("/modules/pinned", response_model=list[schemas.PinnedModuleInDB])
async def get_pinned(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    return await crud.get_pinned_modules(db, user.id)


@router.put("/modules/pinned", response_model=list[schemas.PinnedModuleInDB])
async def set_pinned(
    data: schemas.PinnedModuleUpdate,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    return await crud.set_pinned_modules(db, user.id, data.module_slugs)


@router.get("/modules/favourites", response_model=list[schemas.FavouriteModuleInDB])
async def get_favourites(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    return await crud.get_favourite_modules(db, user.id)


@router.post("/modules/favourites", response_model=schemas.FavouriteModuleInDB, status_code=201)
async def add_fav(
    data: schemas.ModuleSlugCreate,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    return await crud.add_favourite(db, user.id, data.module_slug)


@router.delete("/modules/favourites/{module_slug}", status_code=204)
async def remove_fav(
    module_slug: str,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    removed = await crud.remove_favourite(db, user.id, module_slug)
    if not removed:
        raise HTTPException(status_code=404, detail="Favourite not found")


@router.get("/modules/recent", response_model=list[schemas.RecentModuleInDB])
async def get_recent(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    return await crud.get_recent_modules(db, user.id)


@router.post("/modules/recent", response_model=schemas.RecentModuleInDB, status_code=201)
async def record_recent(
    data: schemas.ModuleSlugCreate,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    return await crud.record_recent_module(db, user.id, data.module_slug)


# ─── Guided Tours ────────────────────────────────────────────────────────────

@router.get("/tours", response_model=list[schemas.GuidedTourInDB])
async def get_my_tours(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    return await crud.get_tours(db, user.id)


@router.post("/tours", response_model=schemas.GuidedTourInDB, status_code=201)
async def create_my_tour(
    data: schemas.GuidedTourCreate,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    return await crud.create_tour(db, user.id, data.tour_key)


@router.patch("/tours/{tour_key}", response_model=schemas.GuidedTourInDB)
async def update_my_tour(
    tour_key: str,
    data: schemas.GuidedTourUpdate,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    tour = await crud.update_tour(db, user.id, tour_key, **data.model_dump(exclude_unset=True))
    if not tour:
        tour = await crud.create_tour(db, user.id, tour_key)
        tour = await crud.update_tour(db, user.id, tour_key, **data.model_dump(exclude_unset=True))
    return tour


# ─── Workspace Templates ─────────────────────────────────────────────────────

@router.get("/templates", response_model=list[schemas.WorkspaceTemplateInDB])
async def list_templates(db: AsyncSession = Depends(get_db)):
    return await crud.get_templates(db)


# ─── Team Invitations ────────────────────────────────────────────────────────

@router.get("/invitations", response_model=list[schemas.TeamInvitationInDB])
async def get_my_invitations(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    from app.modules.organizations.crud import get_or_create_default_organization
    org = await get_or_create_default_organization(db, user.id, user.name)
    return await crud.get_invitations(db, org.id)


@router.post("/invitations", response_model=schemas.TeamInvitationInDB, status_code=201)
async def create_my_invitation(
    data: schemas.TeamInvitationCreate,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    from app.modules.organizations.crud import get_or_create_default_organization
    org = await get_or_create_default_organization(db, user.id, user.name)
    return await crud.create_invitation(db, org.id, user.id, data.email, data.role)


@router.post("/invitations/bulk", response_model=list[schemas.TeamInvitationInDB], status_code=201)
async def bulk_create_invitations(
    data: schemas.TeamInvitationBulkCreate,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    from app.modules.organizations.crud import get_or_create_default_organization
    org = await get_or_create_default_organization(db, user.id, user.name)
    invitations = [{"email": i.email, "role": i.role} for i in data.invitations]
    return await crud.bulk_create_invitations(db, org.id, user.id, invitations)


@router.post("/invitations/{invitation_id}/resend", response_model=schemas.TeamInvitationInDB)
async def resend_invitation(
    invitation_id: int,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    from app.modules.organizations.crud import get_or_create_default_organization
    org = await get_or_create_default_organization(db, user.id, user.name)
    inv = await crud.resend_invitation(db, invitation_id, org.id)
    if not inv:
        raise HTTPException(status_code=404, detail="Invitation not found or already processed")
    return inv


@router.post("/invitations/{invitation_id}/cancel", response_model=schemas.TeamInvitationInDB)
async def cancel_invitation(
    invitation_id: int,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    from app.modules.organizations.crud import get_or_create_default_organization
    org = await get_or_create_default_organization(db, user.id, user.name)
    inv = await crud.cancel_invitation(db, invitation_id, org.id)
    if not inv:
        raise HTTPException(status_code=404, detail="Invitation not found or already processed")
    return inv


# ─── Overview ────────────────────────────────────────────────────────────────

@router.get("/overview", response_model=schemas.OnboardingOverview)
async def get_onboarding_overview(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get complete onboarding state for the current user."""
    progress = await crud.get_progress(db, user.id)
    if not progress:
        progress = await crud.create_progress(db, user.id)

    checklist = await crud.get_checklist(db, user.id)
    if not checklist:
        checklist = await crud.init_checklist(db, user.id)
    await crud.tick_finished_items(db, user, checklist)

    pinned = await crud.get_pinned_modules(db, user.id)
    favourites = await crud.get_favourite_modules(db, user.id)
    recent = await crud.get_recent_modules(db, user.id)
    tours = await crud.get_tours(db, user.id)

    from app.modules.organizations.crud import get_or_create_default_organization
    org = await get_or_create_default_organization(db, user.id, user.name)
    invitations = await crud.get_invitations(db, org.id)

    return schemas.OnboardingOverview(
        progress=schemas.OnboardingProgressInDB.model_validate(progress),
        checklist=[schemas.SetupChecklistInDB.model_validate(c) for c in checklist],
        pinned_modules=[schemas.PinnedModuleInDB.model_validate(p) for p in pinned],
        favourite_modules=[schemas.FavouriteModuleInDB.model_validate(f) for f in favourites],
        recent_modules=[schemas.RecentModuleInDB.model_validate(r) for r in recent],
        tours=[schemas.GuidedTourInDB.model_validate(t) for t in tours],
        invitations=[schemas.TeamInvitationInDB.model_validate(i) for i in invitations],
    )


# ─── Complete Onboarding ─────────────────────────────────────────────────────

@router.post("/complete", response_model=schemas.OnboardingCompleteResponse)
async def complete_onboarding(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Mark onboarding as complete."""
    progress = await crud.update_progress(
        db, user.id,
        is_completed=True,
        progress_pct=100.0,
    )
    if not progress:
        progress = await crud.create_progress(db, user.id)
        progress = await crud.update_progress(db, user.id, is_completed=True, progress_pct=100.0)
    return schemas.OnboardingCompleteResponse(
        success=True,
        message="Onboarding completed successfully!",
        progress=schemas.OnboardingProgressInDB.model_validate(progress),
    )
