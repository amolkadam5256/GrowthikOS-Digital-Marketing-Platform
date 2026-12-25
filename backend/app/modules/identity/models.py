"""Phase 5 – Identity & Access Management ORM models.

Covers: social accounts, MFA, password history, refresh tokens,
user sessions, audit logs, security events, user preferences,
invitations, roles, permissions, and role/permission assignments.
"""

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    JSON,
    LargeBinary,
    UniqueConstraint,
    Index,
    text,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


# ── Social Account ──────────────────────────────────────────────────────────
class SocialAccount(Base):
    """Linked OAuth provider accounts (Google, GitHub, etc.)."""

    __tablename__ = "social_accounts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="CASCADE"), nullable=False)
    provider = Column(String(50), nullable=False)  # google, github, microsoft, apple, facebook, linkedin
    provider_user_id = Column(String(255), nullable=False)
    email = Column(String(255), nullable=True)
    access_token = Column(Text, nullable=True)
    refresh_token = Column(Text, nullable=True)
    linked_at = Column(DateTime(timezone=True), server_default=func.now())
    last_used_at = Column(DateTime(timezone=True), nullable=True)

    user = relationship("User", back_populates="social_accounts")

    __table_args__ = (
        UniqueConstraint("provider", "provider_user_id", name="uq_social_provider_user"),
        Index("ix_social_user_provider", "user_id", "provider"),
    )


# ── MFA Setup ───────────────────────────────────────────────────────────────
class MFASetup(Base):
    """Multi-factor authentication configuration per user."""

    __tablename__ = "mfa_setups"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="CASCADE"), nullable=False)
    method = Column(String(50), nullable=False)  # totp, sms, email
    secret = Column(String(255), nullable=True)  # TOTP secret
    phone = Column(String(50), nullable=True)
    is_verified = Column(Boolean, default=False)
    is_enabled = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="mfa_setups")


# ── Recovery Codes ──────────────────────────────────────────────────────────
class RecoveryCode(Base):
    """One-time recovery codes for MFA backup."""

    __tablename__ = "recovery_codes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="CASCADE"), nullable=False)
    code_hash = Column(String(255), nullable=False)
    is_used = Column(Boolean, default=False)
    used_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User")


# ── Password History ────────────────────────────────────────────────────────
class PasswordHistory(Base):
    """Tracks previous passwords to prevent reuse."""

    __tablename__ = "password_history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="CASCADE"), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User")


# ── Refresh Token ───────────────────────────────────────────────────────────
class RefreshTokenRecord(Base):
    """Tracks issued refresh tokens for revocation."""

    __tablename__ = "refresh_tokens"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="CASCADE"), nullable=False)
    session_id = Column(Integer, ForeignKey("user_sessions.id", ondelete="CASCADE"), nullable=True, index=True)
    token_hash = Column(String(255), nullable=False, unique=True)
    device_info = Column(String(500), nullable=True)
    ip_address = Column(String(45), nullable=True)
    expires_at = Column(DateTime(timezone=True), nullable=False)
    is_revoked = Column(Boolean, default=False)
    revoked_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="refresh_tokens")

    __table_args__ = (
        Index("ix_refresh_user_active", "user_id", "is_revoked"),
    )


# ── User Session ────────────────────────────────────────────────────────────
class UserSession(Base):
    """Tracks active user sessions for the security center."""

    __tablename__ = "user_sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="CASCADE"), nullable=False)
    session_token = Column(String(255), nullable=False, unique=True)
    device_hash = Column(String(64), nullable=True)  # browser family + system the login belongs to
    remember = Column(Boolean, nullable=False, default=False, server_default="false")
    device_type = Column(String(50), nullable=True)  # desktop, mobile, tablet
    browser = Column(String(100), nullable=True)
    os = Column(String(100), nullable=True)
    ip_address = Column(String(45), nullable=True)
    location = Column(String(255), nullable=True)  # town only, removed after 180 days
    region = Column(String(200), nullable=True)
    location_source = Column(String(10), nullable=True)  # ip: a guess, browser: shared by the person
    accuracy_km = Column(Integer, nullable=True)
    is_new_device = Column(Boolean, nullable=False, default=False, server_default="false")
    is_new_place = Column(Boolean, nullable=False, default=False, server_default="false")
    user_agent = Column(Text, nullable=True)
    last_activity_at = Column(DateTime(timezone=True), server_default=func.now())
    expires_at = Column(DateTime(timezone=True), nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="sessions")

    __table_args__ = (
        Index("ix_session_user_active", "user_id", "is_active"),
        Index("ix_session_place_age", "created_at", postgresql_where=text("location IS NOT NULL")),
    )


class KnownDevice(Base):
    """Browsers a person has signed in with before. Only a fingerprint of a random cookie is kept."""

    __tablename__ = "known_devices"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="CASCADE"), nullable=False)
    device_hash = Column(String(64), nullable=False)
    first_seen_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    last_seen_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    __table_args__ = (UniqueConstraint("user_id", "device_hash", name="uq_known_device"),)


# ── Audit Log ───────────────────────────────────────────────────────────────
class AuditLog(Base):
    """Immutable audit trail for all significant platform actions."""

    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="SET NULL"), nullable=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="SET NULL"), nullable=True)
    action = Column(String(100), nullable=False)  # user.login, role.update, org.create, etc.
    resource_type = Column(String(100), nullable=True)  # user, organization, workspace, role
    resource_id = Column(Integer, nullable=True)
    description = Column(Text, nullable=True)
    metadata_json = Column(JSON, nullable=True)
    ip_address = Column(String(45), nullable=True)
    user_agent = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User")
    organization = relationship("Organization")

    __table_args__ = (
        Index("ix_audit_user", "user_id", "created_at"),
        Index("ix_audit_org", "org_id", "created_at"),
        Index("ix_audit_action", "action"),
    )


# ── Platform staff ──────────────────────────────────────────────────────────
class PlatformStaff(Base):
    """Growthik sub-admins: staff who hold some platform permissions, chosen by a super admin."""

    __tablename__ = "platform_staff"

    user_id = Column(Integer, ForeignKey("user.id", ondelete="CASCADE"), primary_key=True)
    permissions = Column(JSON, nullable=False, default=list)
    granted_by = Column(Integer, ForeignKey("user.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", foreign_keys=[user_id])


# ── Credits ─────────────────────────────────────────────────────────────────
class CreditEntry(Base):
    """Credits given to or used by an organization. The balance is the sum of the rows."""

    __tablename__ = "credit_entries"

    id = Column(Integer, primary_key=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="SET NULL"), nullable=True)
    amount = Column(Integer, nullable=False)
    reason = Column(String(100), nullable=False)
    # One key can be paid once, whatever happens in parallel (e.g. "profile:42").
    once_key = Column(String(100), nullable=True, unique=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


# ── Profile photo ───────────────────────────────────────────────────────────
class UserAvatar(Base):
    __tablename__ = "user_avatars"

    user_id = Column(Integer, ForeignKey("user.id", ondelete="CASCADE"), primary_key=True)
    key = Column(String(64), nullable=False, unique=True)  # unguessable address
    content_type = Column(String(30), nullable=False)
    data = Column(LargeBinary, nullable=False)


# ── Security Event ──────────────────────────────────────────────────────────
class SecurityEvent(Base):
    """Security-relevant events (failed logins, suspicious activity, etc.)."""

    __tablename__ = "security_events"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="SET NULL"), nullable=True)
    event_type = Column(String(100), nullable=False)  # failed_login, password_changed, mfa_enabled, etc.
    severity = Column(String(20), nullable=False, default="info")  # info, warning, critical
    description = Column(Text, nullable=True)
    ip_address = Column(String(45), nullable=True)
    user_agent = Column(Text, nullable=True)
    metadata_json = Column(JSON, nullable=True)
    resolved = Column(Boolean, default=False)
    resolved_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User")

    __table_args__ = (
        Index("ix_security_user", "user_id", "created_at"),
        Index("ix_security_type", "event_type"),
        Index("ix_security_ip", "ip_address", "created_at"),
    )


# ── User Preference ─────────────────────────────────────────────────────────
class UserPreference(Base):
    """Per-user preferences (theme, language, layout, etc.)."""

    __tablename__ = "user_preferences"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="CASCADE"), nullable=False, unique=True)
    theme = Column(String(20), default="auto")
    language = Column(String(10), default="en")
    timezone = Column(String(50), default="UTC")
    sidebar_collapsed = Column(Boolean, default=False)
    dashboard_layout = Column(JSON, nullable=True)
    favorite_modules = Column(JSON, nullable=True)
    notification_preferences = Column(JSON, nullable=True)
    accessibility = Column(JSON, nullable=True)
    keyboard_shortcuts = Column(Boolean, default=True)
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="preferences")


# ── Role ────────────────────────────────────────────────────────────────────
class Role(Base):
    """Platform or organization-scoped role definition."""

    __tablename__ = "roles"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    slug = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=True)  # NULL = platform role
    is_system = Column(Boolean, default=False)  # system roles cannot be deleted
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    permissions = relationship("RolePermission", back_populates="role", cascade="all, delete-orphan")
    user_roles = relationship("UserRole", back_populates="role", cascade="all, delete-orphan")

    __table_args__ = (
        UniqueConstraint("slug", "org_id", name="uq_role_slug_org"),
    )


# ── Permission ──────────────────────────────────────────────────────────────
class Permission(Base):
    """Granular permission definition."""

    __tablename__ = "permissions"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    slug = Column(String(100), nullable=False, unique=True)  # e.g. users.read, org.write
    description = Column(Text, nullable=True)
    resource = Column(String(100), nullable=False)  # users, organizations, workspaces, etc.
    action = Column(String(50), nullable=False)  # read, write, create, delete, export, etc.
    created_at = Column(DateTime(timezone=True), server_default=func.now())


# ── Role ↔ Permission mapping ───────────────────────────────────────────────
class RolePermission(Base):
    """Maps permissions to roles."""

    __tablename__ = "role_permissions"

    id = Column(Integer, primary_key=True, index=True)
    role_id = Column(Integer, ForeignKey("roles.id", ondelete="CASCADE"), nullable=False)
    permission_id = Column(Integer, ForeignKey("permissions.id", ondelete="CASCADE"), nullable=False)

    role = relationship("Role", back_populates="permissions")
    permission = relationship("Permission")

    __table_args__ = (
        UniqueConstraint("role_id", "permission_id", name="uq_role_permission"),
    )


# ── User ↔ Role mapping ─────────────────────────────────────────────────────
class UserRole(Base):
    """Maps roles to users within an organization scope."""

    __tablename__ = "user_roles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="CASCADE"), nullable=False)
    role_id = Column(Integer, ForeignKey("roles.id", ondelete="CASCADE"), nullable=False)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=True)
    granted_at = Column(DateTime(timezone=True), server_default=func.now())
    granted_by = Column(Integer, ForeignKey("user.id", ondelete="SET NULL"), nullable=True)

    role = relationship("Role", back_populates="user_roles")
    user = relationship("User", back_populates="user_roles", foreign_keys=[user_id])
    organization = relationship("Organization")
    granter = relationship("User", foreign_keys=[granted_by])

    __table_args__ = (
        UniqueConstraint("user_id", "role_id", "org_id", name="uq_user_role_org"),
    )


# ── Invitation ──────────────────────────────────────────────────────────────
class Invitation(Base):
    """Pending team/workspace invitations."""

    __tablename__ = "invitations"

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    email = Column(String(255), nullable=False)
    role = Column(String(100), nullable=False, default="member")
    invited_by = Column(Integer, ForeignKey("user.id", ondelete="SET NULL"), nullable=True)
    token = Column(String(255), nullable=False, unique=True)
    status = Column(String(20), nullable=False, default="pending")  # pending, accepted, rejected, expired
    message = Column(Text, nullable=True)
    expires_at = Column(DateTime(timezone=True), nullable=False)
    accepted_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    organization = relationship("Organization")
    inviter = relationship("User")

    __table_args__ = (
        Index("ix_invitation_org_status", "org_id", "status"),
        Index("ix_invitation_email", "email"),
    )
