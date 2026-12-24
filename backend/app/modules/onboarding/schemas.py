"""Phase 6 – Onboarding Pydantic schemas."""

from __future__ import annotations

from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel, EmailStr

from app.modules.identity.schemas import WebAddress


# ─── Onboarding Progress ─────────────────────────────────────────────────────

class OnboardingProgressInDB(BaseModel):
    id: int
    user_id: int
    org_id: Optional[int] = None
    current_step: int
    is_completed: bool
    completed_at: Optional[datetime] = None
    skipped: bool
    step_flags: Optional[dict[str, Any]] = None
    progress_pct: float
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class OnboardingStepUpdate(BaseModel):
    step: int
    completed: bool = True


class OnboardingProgressUpdate(BaseModel):
    current_step: Optional[int] = None
    is_completed: Optional[bool] = None
    skipped: Optional[bool] = None
    step_flags: Optional[dict[str, Any]] = None


# ─── Setup Checklist ─────────────────────────────────────────────────────────

class SetupChecklistInDB(BaseModel):
    id: int
    user_id: int
    org_id: Optional[int] = None
    key: str
    label: str
    description: Optional[str] = None
    is_done: bool
    completed_at: Optional[datetime] = None
    sort_order: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class SetupChecklistUpdate(BaseModel):
    key: str
    is_done: bool


class SetupChecklistBatchUpdate(BaseModel):
    items: list[SetupChecklistUpdate]


# ─── Dashboard Layout ────────────────────────────────────────────────────────

class DashboardLayoutCreate(BaseModel):
    name: str = "Default"
    widgets: Optional[list[dict[str, Any]]] = None


class DashboardLayoutUpdate(BaseModel):
    name: Optional[str] = None
    is_active: Optional[bool] = None
    widgets: Optional[list[dict[str, Any]]] = None


class DashboardLayoutInDB(BaseModel):
    id: int
    user_id: int
    name: str
    is_active: bool
    widgets: Optional[list[dict[str, Any]]] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


# ─── Pinned / Favourite / Recent Modules ─────────────────────────────────────

class ModuleSlugCreate(BaseModel):
    module_slug: str


class PinnedModuleInDB(BaseModel):
    id: int
    user_id: int
    module_slug: str
    sort_order: int
    created_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class FavouriteModuleInDB(BaseModel):
    id: int
    user_id: int
    module_slug: str
    created_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class RecentModuleInDB(BaseModel):
    id: int
    user_id: int
    module_slug: str
    accessed_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class PinnedModuleUpdate(BaseModel):
    module_slugs: list[str]


# ─── Guided Tour ─────────────────────────────────────────────────────────────

class GuidedTourCreate(BaseModel):
    tour_key: str


class GuidedTourUpdate(BaseModel):
    is_completed: Optional[bool] = None
    current_step: Optional[int] = None


class GuidedTourInDB(BaseModel):
    id: int
    user_id: int
    tour_key: str
    is_completed: bool
    completed_at: Optional[datetime] = None
    current_step: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


# ─── Workspace Template ──────────────────────────────────────────────────────

class WorkspaceTemplateInDB(BaseModel):
    id: int
    name: str
    slug: str
    description: Optional[str] = None
    default_widgets: Optional[list[dict[str, Any]]] = None
    default_modules: Optional[list[str]] = None
    is_active: bool
    created_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


# ─── Team Invitation ─────────────────────────────────────────────────────────

class TeamInvitationCreate(BaseModel):
    email: EmailStr
    role: str = "member"


class TeamInvitationBulkCreate(BaseModel):
    invitations: list[TeamInvitationCreate]


class TeamInvitationInDB(BaseModel):
    id: int
    org_id: int
    invited_by: Optional[int] = None
    email: str
    role: str
    status: str
    sent_at: Optional[datetime] = None
    accepted_at: Optional[datetime] = None
    cancelled_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


# ─── Onboarding Wizard ───────────────────────────────────────────────────────

class OrganizationSetupData(BaseModel):
    name: Optional[str] = None
    business_type: Optional[str] = None
    industry: Optional[str] = None
    company_size: Optional[str] = None
    website: WebAddress = None
    logo_url: WebAddress = None
    primary_color: Optional[str] = None
    timezone: Optional[str] = None
    language: Optional[str] = None
    country: Optional[str] = None
    currency: Optional[str] = None


class WorkspaceSetupData(BaseModel):
    name: str
    description: Optional[str] = None
    logo_url: WebAddress = None
    color: Optional[str] = None


class ModuleSelectionData(BaseModel):
    selected_modules: list[str]


class InitialConfigData(BaseModel):
    brand_settings: Optional[dict[str, Any]] = None
    business_hours: Optional[dict[str, Any]] = None
    notification_preferences: Optional[dict[str, Any]] = None
    default_dashboard: Optional[str] = None
    date_format: Optional[str] = None
    time_format: Optional[str] = None
    language: Optional[str] = None
    theme: Optional[str] = None


class SampleDataRequest(BaseModel):
    enable: bool = True
    categories: Optional[list[str]] = None  # contacts, campaigns, reports, etc.


class OnboardingCompleteResponse(BaseModel):
    success: bool
    message: str
    progress: Optional[OnboardingProgressInDB] = None


class OnboardingOverview(BaseModel):
    """Full onboarding state returned to the frontend."""
    progress: OnboardingProgressInDB
    checklist: list[SetupChecklistInDB]
    pinned_modules: list[PinnedModuleInDB]
    favourite_modules: list[FavouriteModuleInDB]
    recent_modules: list[RecentModuleInDB]
    tours: list[GuidedTourInDB]
    invitations: list[TeamInvitationInDB]
