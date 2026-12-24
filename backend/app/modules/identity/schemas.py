"""Phase 5 – Pydantic schemas for identity & access management."""

from __future__ import annotations

from datetime import datetime
from typing import Any, Optional, Literal

from pydantic import BaseModel, EmailStr, Field


# ── User Profile ────────────────────────────────────────────────────────────
class UserProfileUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    avatar_url: Optional[str] = None
    job_title: Optional[str] = None
    department: Optional[str] = None
    bio: Optional[str] = None
    language: Optional[str] = None
    timezone: Optional[str] = None


class UserProfileResponse(BaseModel):
    id: int
    email: str
    phone: Optional[str] = None
    username: Optional[str] = None
    name: Optional[str] = None
    avatar_url: Optional[str] = None
    job_title: Optional[str] = None
    department: Optional[str] = None
    bio: Optional[str] = None
    is_superuser: bool = False
    is_active: bool
    account_type: str
    status: str
    email_verified: bool
    phone_verified: bool
    mfa_enabled: bool
    language: str
    timezone: str
    last_login: Optional[datetime] = None
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Registration ────────────────────────────────────────────────────────────
class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)
    name: str
    phone: Optional[str] = None
    account_type: str = "personal"  # personal, organization, company, agency
    org_name: Optional[str] = None
    invite_token: Optional[str] = None
    referral_code: Optional[str] = None


class RegisterResponse(BaseModel):
    id: int
    email: str
    name: str
    message: str = "Account created. Please verify your email."

    model_config = {"from_attributes": True}


# ── Auth ────────────────────────────────────────────────────────────────────
class LoginRequest(BaseModel):
    email: Optional[str] = None
    username: Optional[str] = None
    phone: Optional[str] = None
    password: Optional[str] = None
    otp: Optional[str] = None
    remember_me: bool = False
    login_type: str = "password"  # password, otp, magic_link


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserProfileResponse
    requires_mfa: bool = False


class RefreshRequest(BaseModel):
    refresh_token: str


class MagicLinkRequest(BaseModel):
    email: EmailStr


class MagicLinkVerify(BaseModel):
    token: str


class OTPRequest(BaseModel):
    phone: str


class OTPVerify(BaseModel):
    phone: str
    code: str


# ── Password ────────────────────────────────────────────────────────────────
class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str = Field(min_length=8)


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str = Field(min_length=8)


class PasswordStrengthResponse(BaseModel):
    score: int  # 0-4
    label: str  # weak, fair, good, strong, very_strong
    suggestions: list[str] = []


# ── MFA ─────────────────────────────────────────────────────────────────────
class MFASetupRequest(BaseModel):
    method: str  # totp, sms, email
    phone: Optional[str] = None


class MFASetupResponse(BaseModel):
    secret: str
    qr_uri: str
    method: str


class MFAVerifyRequest(BaseModel):
    code: str
    method: str = "totp"


class MFAStatusResponse(BaseModel):
    enabled: bool
    method: Optional[str] = None
    recovery_codes_remaining: int = 0


class RecoveryCodesResponse(BaseModel):
    codes: list[str]


# ── Social Auth ─────────────────────────────────────────────────────────────
class SocialAccountResponse(BaseModel):
    id: int
    provider: str
    email: Optional[str] = None
    linked_at: datetime

    model_config = {"from_attributes": True}


class SocialLinkRequest(BaseModel):
    provider: str
    access_token: str
    provider_user_id: str
    email: Optional[str] = None


# ── Organization ────────────────────────────────────────────────────────────
class OrganizationCreate(BaseModel):
    name: str
    slug: Optional[str] = None
    logo_url: Optional[str] = None
    domain: Optional[str] = None
    locale: Optional[str] = "en"
    timezone: Optional[str] = "UTC"


class OrganizationUpdate(BaseModel):
    name: Optional[str] = None
    logo_url: Optional[str] = None
    branding: Optional[dict[str, Any]] = None
    domain: Optional[str] = None
    locale: Optional[str] = None
    timezone: Optional[str] = None
    billing_email: Optional[str] = None
    billing_name: Optional[str] = None
    billing_address: Optional[str] = None
    tax_id: Optional[str] = None
    settings: Optional[dict[str, Any]] = None


class OrganizationResponse(BaseModel):
    id: int
    name: str
    slug: Optional[str] = None
    plan: str
    status: str
    logo_url: Optional[str] = None
    domain: Optional[str] = None
    locale: str
    timezone: str
    billing_email: Optional[str] = None
    max_members: int
    is_personal: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class OrganizationMemberResponse(BaseModel):
    id: int
    org_id: int
    user_id: int
    role: str
    status: str
    job_title: Optional[str] = None
    department: Optional[str] = None
    joined_at: datetime
    user: Optional[UserProfileResponse] = None

    model_config = {"from_attributes": True}


# ── Workspace ───────────────────────────────────────────────────────────────
class WorkspaceCreate(BaseModel):
    name: str
    slug: Optional[str] = None
    description: Optional[str] = None
    template: Optional[str] = None


class WorkspaceUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    logo_url: Optional[str] = None
    status: Optional[str] = None
    settings: Optional[dict[str, Any]] = None


class WorkspaceResponse(BaseModel):
    id: int
    org_id: int
    name: str
    slug: Optional[str] = None
    description: Optional[str] = None
    logo_url: Optional[str] = None
    status: str
    is_default: bool
    template: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Invitation ──────────────────────────────────────────────────────────────
class InvitationCreate(BaseModel):
    email: EmailStr
    role: Literal["admin", "member"] = "member"  # ownership is only ever transferred
    message: Optional[str] = None


class InvitationBulkCreate(BaseModel):
    invitations: list[InvitationCreate] = Field(min_length=1, max_length=50)


class InvitationResponse(BaseModel):
    id: int
    org_id: int
    email: str
    role: str
    status: str
    message: Optional[str] = None
    expires_at: datetime
    created_at: datetime
    email_sent: bool = False

    model_config = {"from_attributes": True}


class InvitationAccept(BaseModel):
    token: str


# ── Role & Permission ───────────────────────────────────────────────────────
class PermissionResponse(BaseModel):
    id: int
    name: str
    slug: str
    resource: str
    action: str
    description: Optional[str] = None

    model_config = {"from_attributes": True}


class RoleCreate(BaseModel):
    name: str
    slug: str
    description: Optional[str] = None
    permission_ids: list[int] = []


class RoleUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    permission_ids: Optional[list[int]] = None


class RoleResponse(BaseModel):
    id: int
    name: str
    slug: str
    description: Optional[str] = None
    org_id: Optional[int] = None
    is_system: bool
    permissions: list[PermissionResponse] = []
    created_at: datetime

    model_config = {"from_attributes": True}


class UserRoleAssign(BaseModel):
    user_id: int
    role_id: int
    org_id: Optional[int] = None


class UserRoleResponse(BaseModel):
    id: int
    user_id: int
    role_id: int
    org_id: Optional[int] = None
    role: Optional[RoleResponse] = None
    granted_at: datetime

    model_config = {"from_attributes": True}


# ── Session ─────────────────────────────────────────────────────────────────
class SessionResponse(BaseModel):
    id: int
    device_type: Optional[str] = None
    browser: Optional[str] = None
    os: Optional[str] = None
    ip_address: Optional[str] = None
    location: Optional[str] = None
    last_activity_at: datetime
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Security ────────────────────────────────────────────────────────────────
class SecurityEventResponse(BaseModel):
    id: int
    event_type: str
    severity: str
    description: Optional[str] = None
    ip_address: Optional[str] = None
    resolved: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class SecurityDashboardResponse(BaseModel):
    login_history: list[SecurityEventResponse] = []
    active_sessions: list[SessionResponse] = []
    failed_attempts: int = 0
    mfa_status: MFAStatusResponse
    password_status: str = "good"  # good, expiring, expired
    security_alerts: list[SecurityEventResponse] = []


# ── Audit Log ───────────────────────────────────────────────────────────────
class AuditLogResponse(BaseModel):
    id: int
    user_id: Optional[int] = None
    org_id: Optional[int] = None
    action: str
    resource_type: Optional[str] = None
    resource_id: Optional[int] = None
    description: Optional[str] = None
    ip_address: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Preferences ─────────────────────────────────────────────────────────────
class PreferencesUpdate(BaseModel):
    theme: Optional[str] = None
    language: Optional[str] = None
    timezone: Optional[str] = None
    sidebar_collapsed: Optional[bool] = None
    dashboard_layout: Optional[dict[str, Any]] = None
    favorite_modules: Optional[list[str]] = None
    notification_preferences: Optional[dict[str, Any]] = None
    accessibility: Optional[dict[str, Any]] = None
    keyboard_shortcuts: Optional[bool] = None


class PreferencesResponse(BaseModel):
    theme: str
    language: str
    timezone: str
    sidebar_collapsed: bool
    dashboard_layout: Optional[dict[str, Any]] = None
    favorite_modules: Optional[list[str]] = None
    notification_preferences: Optional[dict[str, Any]] = None
    accessibility: Optional[dict[str, Any]] = None
    keyboard_shortcuts: bool

    model_config = {"from_attributes": True}


# ── Email Verification ──────────────────────────────────────────────────────
class VerifyEmailRequest(BaseModel):
    token: str


class ResendVerificationRequest(BaseModel):
    email: EmailStr
