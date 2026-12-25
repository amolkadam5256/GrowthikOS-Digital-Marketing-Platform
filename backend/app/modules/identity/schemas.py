"""Phase 5 – Pydantic schemas for identity & access management."""

from __future__ import annotations

from datetime import datetime
from typing import Annotated, Any, Literal, Optional

from pydantic import AfterValidator, BaseModel, EmailStr, Field, field_validator, model_validator

from app.core.client import normalize_email, normalize_phone
from app.core.permissions import ORG_PERMISSIONS, PLATFORM_PERMISSIONS

COMMON_PASSWORDS = {
    "password", "password1", "password12", "password123", "passw0rd", "12345678", "123456789", "1234567890",
    "qwerty123", "qwertyuiop", "11111111", "00000000", "iloveyou", "admin123", "admin1234", "welcome1",
    "welcome123", "india123", "abcd1234", "abc12345", "letmein1", "growthik", "growthik123", "growthikos",
}


def _good_password(value: str) -> str:
    if value.lower() in COMMON_PASSWORDS or len(set(value)) < 4:
        raise ValueError("This password is too easy to guess. Choose another one.")
    return value


def _phone(value: str | None) -> str | None:
    if value is None or not value.strip():
        return None
    phone = normalize_phone(value)
    if phone is None:
        raise ValueError("Enter a valid mobile number, for example +91 98765 43210.")
    return phone


def _web_address(value: str | None) -> str | None:
    if not value or not value.strip():
        return None
    value = value.strip()
    if "://" not in value and not value.lower().startswith(("javascript:", "data:")):
        value = f"https://{value}"
    if not value.lower().startswith(("http://", "https://")) or " " in value:
        raise ValueError("Enter a web address, for example https://example.com.")
    return value


def _link(value: str | None) -> str | None:
    """A page of this app, or a normal web address. Never javascript: and never //other-site."""
    if value and value.startswith("/") and value[1:2] not in ("/", "\\"):
        return value
    return _web_address(value)


NewPassword = Annotated[str, Field(min_length=8, max_length=128), AfterValidator(_good_password)]
Email = Annotated[EmailStr, AfterValidator(normalize_email)]
Phone = Annotated[Optional[str], AfterValidator(_phone)]
WebAddress = Annotated[Optional[str], Field(max_length=255), AfterValidator(_web_address)]
Link = Annotated[Optional[str], Field(max_length=500), AfterValidator(_link)]
OrgRole = Literal["admin", "sub_admin", "member", "finance", "viewer"]  # ownership is only ever transferred


# ── User Profile ────────────────────────────────────────────────────────────
class UserProfileUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=255)
    email: Optional[Email] = None  # only to add one: a confirmed address is not replaced here
    phone: Phone = None
    job_title: Optional[str] = Field(default=None, max_length=255)
    department: Optional[str] = Field(default=None, max_length=255)
    bio: Optional[str] = Field(default=None, max_length=2000)
    birth_year: Optional[int] = Field(default=None, ge=1920, le=2015)
    language: Optional[str] = Field(default=None, max_length=10)
    timezone: Optional[str] = Field(default=None, max_length=50)


class UserProfileResponse(BaseModel):
    id: int
    email: Optional[str] = None
    phone: Optional[str] = None
    username: Optional[str] = None
    name: Optional[str] = None
    avatar_url: Optional[str] = None
    job_title: Optional[str] = None
    department: Optional[str] = None
    bio: Optional[str] = None
    birth_year: Optional[int] = None
    has_password: bool = True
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
    """An email, a mobile number, or both."""

    email: Optional[Email] = None
    phone: Phone = None
    password: NewPassword
    name: str = Field(min_length=1, max_length=255)
    account_type: Literal["personal", "organization", "company", "agency"] = "personal"
    org_name: Optional[str] = Field(default=None, max_length=255)

    @field_validator("email", mode="before")
    @classmethod
    def blank_email(cls, value: Any) -> Any:
        return None if isinstance(value, str) and not value.strip() else value

    @model_validator(mode="after")
    def one_login_name(self) -> "RegisterRequest":
        if not self.email and not self.phone:
            raise ValueError("Enter an email address or a mobile number.")
        return self


class RegisterResponse(BaseModel):
    id: int
    email: Optional[str] = None
    name: str
    message: str = "Account created. Please verify your email."

    model_config = {"from_attributes": True}


# ── Auth ────────────────────────────────────────────────────────────────────
class LoginRequest(BaseModel):
    identifier: Optional[str] = Field(default=None, max_length=255)  # email or mobile number
    email: Optional[str] = Field(default=None, max_length=255)
    phone: Optional[str] = Field(default=None, max_length=50)
    password: str = Field(min_length=1, max_length=128)
    remember_me: bool = False
    sign_out_others: bool = False  # yes to "you are signed in elsewhere"
    code: str = Field(default="", max_length=20)  # second step, when the account has one


class ContinueLogin(BaseModel):
    sign_out_others: bool = False
    code: str = Field(default="", max_length=20)


class LoginResponse(BaseModel):
    """Browsers only get cookies. The tokens are filled in for the mobile app."""

    user: UserProfileResponse
    access_token: Optional[str] = None
    refresh_token: Optional[str] = None
    token_type: str = "bearer"


class RefreshRequest(BaseModel):
    refresh_token: str = Field(max_length=2000)


# ── Password ────────────────────────────────────────────────────────────────
class ForgotPasswordRequest(BaseModel):
    email: Email


class ResetPasswordRequest(BaseModel):
    token: str = Field(max_length=500)
    new_password: NewPassword


class ChangePasswordRequest(BaseModel):
    current_password: str = Field(default="", max_length=128)  # empty only for accounts without a password
    new_password: NewPassword


class PasswordStrengthResponse(BaseModel):
    score: int  # 0-4
    label: str  # weak, fair, good, strong, very_strong
    suggestions: list[str] = []


# ── MFA ─────────────────────────────────────────────────────────────────────
class MFASetupRequest(BaseModel):
    password: str = Field(default="", max_length=128)  # empty only for accounts without a password


class MFASetupResponse(BaseModel):
    secret: str
    uri: str


class CodeRequest(BaseModel):
    code: str = Field(min_length=6, max_length=20)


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


# ── Organization ────────────────────────────────────────────────────────────
class OrganizationCreate(BaseModel):
    name: str
    slug: Optional[str] = None
    logo_url: WebAddress = None
    domain: Optional[str] = None
    locale: Optional[str] = "en"
    timezone: Optional[str] = "UTC"


class OrganizationUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=255)
    logo_url: WebAddress = None
    branding: Optional[dict[str, Any]] = None
    domain: Optional[str] = Field(default=None, max_length=255)
    locale: Optional[str] = Field(default=None, max_length=10)
    timezone: Optional[str] = Field(default=None, max_length=50)
    industry: Optional[str] = Field(default=None, max_length=100)
    website: WebAddress = None
    team_size: Optional[Literal["1", "2-10", "11-50", "51-200", "200+"]] = None
    account_handlers: Optional[int] = Field(default=None, ge=1, le=10_000)
    marketing_budget: Optional[Literal["Under ₹25,000", "₹25,000 - ₹1 lakh", "₹1 - 5 lakh", "₹5 - 25 lakh", "Above ₹25 lakh"]] = None
    annual_revenue: Optional[Literal["Under ₹10 lakh", "₹10 lakh - ₹1 crore", "₹1 - 10 crore", "₹10 - 100 crore", "Above ₹100 crore"]] = None
    billing_email: Optional[Email] = None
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
    industry: Optional[str] = None
    website: Optional[str] = None
    team_size: Optional[str] = None
    account_handlers: Optional[int] = None
    marketing_budget: Optional[str] = None
    annual_revenue: Optional[str] = None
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
    name: Optional[str] = Field(default=None, min_length=1, max_length=255)
    description: Optional[str] = None
    logo_url: WebAddress = None
    status: Optional[Literal["active", "archived"]] = None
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
    email: Email
    role: OrgRole = "member"
    message: Optional[str] = Field(default=None, max_length=1000)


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
    name: str = Field(min_length=1, max_length=100)
    slug: str = Field(pattern=r"^[a-z0-9_-]{1,100}$")
    description: Optional[str] = Field(default=None, max_length=1000)
    permission_ids: list[int] = Field(default=[], max_length=len(ORG_PERMISSIONS))


class RoleUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    description: Optional[str] = Field(default=None, max_length=1000)
    permission_ids: Optional[list[int]] = Field(default=None, max_length=len(ORG_PERMISSIONS))


class BuiltInRole(BaseModel):
    slug: str
    name: str
    description: str
    permissions: list[str]
    can_assign: bool = False


class MemberRoleUpdate(BaseModel):
    role: OrgRole


class SeatSummary(BaseModel):
    plan: str
    used: int
    invited: int
    limit: int
    devices_per_person: int


class OrganizationAccess(BaseModel):
    """What the signed-in person may do in one organization."""

    role: str
    permissions: list[str]
    seats: SeatSummary


# ── Growthik staff ──────────────────────────────────────────────────────────
class StaffUpdate(BaseModel):
    email: Email
    permissions: list[Literal[tuple(PLATFORM_PERMISSIONS)]] = Field(min_length=1)


class StaffResponse(BaseModel):
    user_id: int
    email: Optional[str] = None
    name: Optional[str] = None
    is_superuser: bool = False
    permissions: list[str]


class StatusUpdate(BaseModel):
    status: Literal["active", "suspended"]


# ── Profile reminder ────────────────────────────────────────────────────────
class ProfileCompletion(BaseModel):
    percent: int
    missing: list[str]
    reward: int
    reward_received: bool
    can_claim: bool
    note: Optional[str] = None
    credits: int


class RoleResponse(BaseModel):
    id: int
    name: str
    slug: str
    description: Optional[str] = None
    org_id: Optional[int] = None
    is_system: bool
    permissions: list[PermissionResponse] = []
    created_at: datetime

    @field_validator("permissions", mode="before")
    @classmethod
    def unwrap(cls, links: Any) -> Any:
        """The table links roles to permissions; callers want the permissions."""
        return [getattr(link, "permission", link) for link in links]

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
    location_source: Optional[str] = None  # ip: a guess, browser: shared by the person
    accuracy_km: Optional[int] = None
    is_new_device: bool = False
    is_new_place: bool = False
    last_activity_at: datetime
    is_active: bool
    is_current: bool = False
    created_at: datetime

    model_config = {"from_attributes": True}


class PositionRequest(BaseModel):
    """Used once to find the nearest town, never stored."""

    latitude: float = Field(ge=-90, le=90, allow_inf_nan=False)
    longitude: float = Field(ge=-180, le=180, allow_inf_nan=False)
    accuracy: float = Field(ge=0, le=50_000, allow_inf_nan=False)  # meters


class NotMeRequest(BaseModel):
    token: str = Field(max_length=1000)


class TeamLogin(BaseModel):
    """How one member signs in. Without internet addresses: a manager does not need them."""

    user_id: int
    name: Optional[str] = None
    email: Optional[str] = None
    role: str
    active_sessions: int
    devices_allowed: int
    last_login: Optional[datetime] = None
    last_active: Optional[datetime] = None
    device: Optional[str] = None
    location: Optional[str] = None
    location_source: Optional[str] = None
    accuracy_km: Optional[int] = None
    new_device: bool = False
    new_place: bool = False
    wrong_tries: int = 0
    two_step: bool
    can_sign_out: bool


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
    token: str = Field(max_length=200)
    password: Optional[str] = Field(default=None, max_length=128)


class ResendVerificationRequest(BaseModel):
    email: Email
