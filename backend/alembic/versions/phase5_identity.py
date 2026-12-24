"""Phase 5: identity, auth, orgs, workspaces, RBAC, sessions, audit

Revision ID: phase5_identity
Revises: 48662c81f74a
Create Date: 2026-07-13 10:00:00.000000
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = "phase5_identity"
down_revision: Union[str, None] = "48662c81f74a"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # ── Extend user table ───────────────────────────────────────────────────
    op.add_column("user", sa.Column("phone", sa.String(50), nullable=True))
    op.add_column("user", sa.Column("username", sa.String(100), nullable=True))
    op.add_column("user", sa.Column("avatar_url", sa.String(500), nullable=True))
    op.add_column("user", sa.Column("job_title", sa.String(255), nullable=True))
    op.add_column("user", sa.Column("department", sa.String(255), nullable=True))
    op.add_column("user", sa.Column("bio", sa.Text(), nullable=True))
    op.add_column("user", sa.Column("account_type", sa.String(50), server_default="personal"))
    op.add_column("user", sa.Column("status", sa.String(50), server_default="active"))
    op.add_column("user", sa.Column("email_verified", sa.Boolean(), server_default="false"))
    op.add_column("user", sa.Column("phone_verified", sa.Boolean(), server_default="false"))
    op.add_column("user", sa.Column("verification_token", sa.String(255), nullable=True))
    op.add_column("user", sa.Column("verification_token_expires", sa.DateTime(timezone=True), nullable=True))
    op.add_column("user", sa.Column("mfa_enabled", sa.Boolean(), server_default="false"))
    op.add_column("user", sa.Column("mfa_type", sa.String(50), nullable=True))
    op.add_column("user", sa.Column("mfa_secret", sa.String(255), nullable=True))
    op.add_column("user", sa.Column("password_changed_at", sa.DateTime(timezone=True), server_default=sa.text("now()")))
    op.add_column("user", sa.Column("password_expires_at", sa.DateTime(timezone=True), nullable=True))
    op.add_column("user", sa.Column("failed_login_attempts", sa.Integer(), server_default="0"))
    op.add_column("user", sa.Column("locked_until", sa.DateTime(timezone=True), nullable=True))
    op.add_column("user", sa.Column("language", sa.String(10), server_default="en"))
    op.add_column("user", sa.Column("timezone", sa.String(50), server_default="UTC"))
    op.add_column("user", sa.Column("last_login", sa.DateTime(timezone=True), nullable=True))
    op.add_column("user", sa.Column("last_login_ip", sa.String(45), nullable=True))
    op.create_index("ix_user_phone", "user", ["phone"], unique=False)
    op.create_index("ix_user_username", "user", ["username"], unique=True)

    # ── Extend organizations table ──────────────────────────────────────────
    op.add_column("organizations", sa.Column("slug", sa.String(255), nullable=True))
    op.add_column("organizations", sa.Column("logo_url", sa.String(500), nullable=True))
    op.add_column("organizations", sa.Column("branding", sa.JSON(), nullable=True))
    op.add_column("organizations", sa.Column("domain", sa.String(255), nullable=True))
    op.add_column("organizations", sa.Column("locale", sa.String(10), server_default="en"))
    op.add_column("organizations", sa.Column("timezone", sa.String(50), server_default="UTC"))
    op.add_column("organizations", sa.Column("billing_email", sa.String(255), nullable=True))
    op.add_column("organizations", sa.Column("billing_name", sa.String(255), nullable=True))
    op.add_column("organizations", sa.Column("billing_address", sa.Text(), nullable=True))
    op.add_column("organizations", sa.Column("tax_id", sa.String(100), nullable=True))
    op.add_column("organizations", sa.Column("settings", sa.JSON(), nullable=True))
    op.add_column("organizations", sa.Column("max_members", sa.Integer(), server_default="10"))
    op.add_column("organizations", sa.Column("is_personal", sa.Boolean(), server_default="false"))
    op.create_index("ix_organizations_slug", "organizations", ["slug"], unique=True)

    # ── Extend organization_members ─────────────────────────────────────────
    op.add_column("organization_members", sa.Column("status", sa.String(50), server_default="active"))
    op.add_column("organization_members", sa.Column("job_title", sa.String(255), nullable=True))
    op.add_column("organization_members", sa.Column("department", sa.String(255), nullable=True))
    op.add_column("organization_members", sa.Column("joined_at", sa.DateTime(timezone=True), server_default=sa.text("now()")))
    op.add_column("organization_members", sa.Column("invited_by", sa.Integer(), nullable=True))
    op.create_foreign_key("fk_org_member_invited_by", "organization_members", "user", ["invited_by"], ["id"], ondelete="SET NULL")

    # ── Workspaces ──────────────────────────────────────────────────────────
    op.create_table(
        "workspaces",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("org_id", sa.Integer(), sa.ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False),
        sa.Column("name", sa.String(255), nullable=False),
        sa.Column("slug", sa.String(255), nullable=True),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("logo_url", sa.String(500), nullable=True),
        sa.Column("status", sa.String(50), server_default="active"),
        sa.Column("is_default", sa.Boolean(), server_default="false"),
        sa.Column("template", sa.String(100), nullable=True),
        sa.Column("settings", sa.JSON(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()")),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index("ix_workspaces_id", "workspaces", ["id"])

    op.create_table(
        "workspace_members",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("workspace_id", sa.Integer(), sa.ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=False),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("user.id", ondelete="CASCADE"), nullable=False),
        sa.Column("role", sa.String(100), server_default="member"),
        sa.Column("joined_at", sa.DateTime(timezone=True), server_default=sa.text("now()")),
    )
    op.create_index("ix_workspace_members_id", "workspace_members", ["id"])

    # ── Identity tables ─────────────────────────────────────────────────────
    op.create_table(
        "social_accounts",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("user.id", ondelete="CASCADE"), nullable=False),
        sa.Column("provider", sa.String(50), nullable=False),
        sa.Column("provider_user_id", sa.String(255), nullable=False),
        sa.Column("email", sa.String(255), nullable=True),
        sa.Column("access_token", sa.Text(), nullable=True),
        sa.Column("refresh_token", sa.Text(), nullable=True),
        sa.Column("linked_at", sa.DateTime(timezone=True), server_default=sa.text("now()")),
        sa.Column("last_used_at", sa.DateTime(timezone=True), nullable=True),
        sa.UniqueConstraint("provider", "provider_user_id", name="uq_social_provider_user"),
    )
    op.create_index("ix_social_accounts_id", "social_accounts", ["id"])
    op.create_index("ix_social_user_provider", "social_accounts", ["user_id", "provider"])

    op.create_table(
        "mfa_setups",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("user.id", ondelete="CASCADE"), nullable=False),
        sa.Column("method", sa.String(50), nullable=False),
        sa.Column("secret", sa.String(255), nullable=True),
        sa.Column("phone", sa.String(50), nullable=True),
        sa.Column("is_verified", sa.Boolean(), server_default="false"),
        sa.Column("is_enabled", sa.Boolean(), server_default="false"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()")),
    )
    op.create_index("ix_mfa_setups_id", "mfa_setups", ["id"])

    op.create_table(
        "recovery_codes",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("user.id", ondelete="CASCADE"), nullable=False),
        sa.Column("code_hash", sa.String(255), nullable=False),
        sa.Column("is_used", sa.Boolean(), server_default="false"),
        sa.Column("used_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()")),
    )
    op.create_index("ix_recovery_codes_id", "recovery_codes", ["id"])

    op.create_table(
        "password_history",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("user.id", ondelete="CASCADE"), nullable=False),
        sa.Column("hashed_password", sa.String(255), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()")),
    )
    op.create_index("ix_password_history_id", "password_history", ["id"])

    op.create_table(
        "refresh_tokens",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("user.id", ondelete="CASCADE"), nullable=False),
        sa.Column("token_hash", sa.String(255), nullable=False, unique=True),
        sa.Column("device_info", sa.String(500), nullable=True),
        sa.Column("ip_address", sa.String(45), nullable=True),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("is_revoked", sa.Boolean(), server_default="false"),
        sa.Column("revoked_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()")),
    )
    op.create_index("ix_refresh_tokens_id", "refresh_tokens", ["id"])
    op.create_index("ix_refresh_user_active", "refresh_tokens", ["user_id", "is_revoked"])

    op.create_table(
        "user_sessions",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("user.id", ondelete="CASCADE"), nullable=False),
        sa.Column("session_token", sa.String(255), nullable=False, unique=True),
        sa.Column("device_type", sa.String(50), nullable=True),
        sa.Column("browser", sa.String(100), nullable=True),
        sa.Column("os", sa.String(100), nullable=True),
        sa.Column("ip_address", sa.String(45), nullable=True),
        sa.Column("location", sa.String(255), nullable=True),
        sa.Column("user_agent", sa.Text(), nullable=True),
        sa.Column("last_activity_at", sa.DateTime(timezone=True), server_default=sa.text("now()")),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("is_active", sa.Boolean(), server_default="true"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()")),
    )
    op.create_index("ix_user_sessions_id", "user_sessions", ["id"])
    op.create_index("ix_session_user_active", "user_sessions", ["user_id", "is_active"])

    op.create_table(
        "audit_logs",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("user.id", ondelete="SET NULL"), nullable=True),
        sa.Column("org_id", sa.Integer(), sa.ForeignKey("organizations.id", ondelete="SET NULL"), nullable=True),
        sa.Column("action", sa.String(100), nullable=False),
        sa.Column("resource_type", sa.String(100), nullable=True),
        sa.Column("resource_id", sa.Integer(), nullable=True),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("metadata_json", sa.JSON(), nullable=True),
        sa.Column("ip_address", sa.String(45), nullable=True),
        sa.Column("user_agent", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()")),
    )
    op.create_index("ix_audit_logs_id", "audit_logs", ["id"])
    op.create_index("ix_audit_user", "audit_logs", ["user_id", "created_at"])
    op.create_index("ix_audit_org", "audit_logs", ["org_id", "created_at"])
    op.create_index("ix_audit_action", "audit_logs", ["action"])

    op.create_table(
        "security_events",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("user.id", ondelete="SET NULL"), nullable=True),
        sa.Column("event_type", sa.String(100), nullable=False),
        sa.Column("severity", sa.String(20), server_default="info"),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("ip_address", sa.String(45), nullable=True),
        sa.Column("user_agent", sa.Text(), nullable=True),
        sa.Column("metadata_json", sa.JSON(), nullable=True),
        sa.Column("resolved", sa.Boolean(), server_default="false"),
        sa.Column("resolved_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()")),
    )
    op.create_index("ix_security_events_id", "security_events", ["id"])
    op.create_index("ix_security_user", "security_events", ["user_id", "created_at"])
    op.create_index("ix_security_type", "security_events", ["event_type"])

    op.create_table(
        "user_preferences",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("user.id", ondelete="CASCADE"), nullable=False, unique=True),
        sa.Column("theme", sa.String(20), server_default="auto"),
        sa.Column("language", sa.String(10), server_default="en"),
        sa.Column("timezone", sa.String(50), server_default="UTC"),
        sa.Column("sidebar_collapsed", sa.Boolean(), server_default="false"),
        sa.Column("dashboard_layout", sa.JSON(), nullable=True),
        sa.Column("favorite_modules", sa.JSON(), nullable=True),
        sa.Column("notification_preferences", sa.JSON(), nullable=True),
        sa.Column("accessibility", sa.JSON(), nullable=True),
        sa.Column("keyboard_shortcuts", sa.Boolean(), server_default="true"),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()")),
    )
    op.create_index("ix_user_preferences_id", "user_preferences", ["id"])

    # ── RBAC tables ─────────────────────────────────────────────────────────
    op.create_table(
        "roles",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("slug", sa.String(100), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("org_id", sa.Integer(), sa.ForeignKey("organizations.id", ondelete="CASCADE"), nullable=True),
        sa.Column("is_system", sa.Boolean(), server_default="false"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()")),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=True),
        sa.UniqueConstraint("slug", "org_id", name="uq_role_slug_org"),
    )
    op.create_index("ix_roles_id", "roles", ["id"])

    op.create_table(
        "permissions",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("slug", sa.String(100), nullable=False, unique=True),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("resource", sa.String(100), nullable=False),
        sa.Column("action", sa.String(50), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()")),
    )
    op.create_index("ix_permissions_id", "permissions", ["id"])

    op.create_table(
        "role_permissions",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("role_id", sa.Integer(), sa.ForeignKey("roles.id", ondelete="CASCADE"), nullable=False),
        sa.Column("permission_id", sa.Integer(), sa.ForeignKey("permissions.id", ondelete="CASCADE"), nullable=False),
        sa.UniqueConstraint("role_id", "permission_id", name="uq_role_permission"),
    )
    op.create_index("ix_role_permissions_id", "role_permissions", ["id"])

    op.create_table(
        "user_roles",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("user.id", ondelete="CASCADE"), nullable=False),
        sa.Column("role_id", sa.Integer(), sa.ForeignKey("roles.id", ondelete="CASCADE"), nullable=False),
        sa.Column("org_id", sa.Integer(), sa.ForeignKey("organizations.id", ondelete="CASCADE"), nullable=True),
        sa.Column("granted_at", sa.DateTime(timezone=True), server_default=sa.text("now()")),
        sa.Column("granted_by", sa.Integer(), sa.ForeignKey("user.id", ondelete="SET NULL"), nullable=True),
        sa.UniqueConstraint("user_id", "role_id", "org_id", name="uq_user_role_org"),
    )
    op.create_index("ix_user_roles_id", "user_roles", ["id"])

    op.create_table(
        "invitations",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("org_id", sa.Integer(), sa.ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False),
        sa.Column("email", sa.String(255), nullable=False),
        sa.Column("role", sa.String(100), server_default="member"),
        sa.Column("invited_by", sa.Integer(), sa.ForeignKey("user.id", ondelete="SET NULL"), nullable=True),
        sa.Column("token", sa.String(255), nullable=False, unique=True),
        sa.Column("status", sa.String(20), server_default="pending"),
        sa.Column("message", sa.Text(), nullable=True),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("accepted_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()")),
    )
    op.create_index("ix_invitations_id", "invitations", ["id"])
    op.create_index("ix_invitation_org_status", "invitations", ["org_id", "status"])
    op.create_index("ix_invitation_email", "invitations", ["email"])


def downgrade() -> None:
    # Drop new tables in reverse order
    op.drop_table("invitations")
    op.drop_table("user_roles")
    op.drop_table("role_permissions")
    op.drop_table("permissions")
    op.drop_table("roles")
    op.drop_table("user_preferences")
    op.drop_table("security_events")
    op.drop_table("audit_logs")
    op.drop_table("user_sessions")
    op.drop_table("refresh_tokens")
    op.drop_table("password_history")
    op.drop_table("recovery_codes")
    op.drop_table("mfa_setups")
    op.drop_table("social_accounts")
    op.drop_table("workspace_members")
    op.drop_table("workspaces")

    # Remove org member columns
    op.drop_column("organization_members", "invited_by")
    op.drop_column("organization_members", "joined_at")
    op.drop_column("organization_members", "department")
    op.drop_column("organization_members", "job_title")
    op.drop_column("organization_members", "status")

    # Remove org columns
    op.drop_column("organizations", "is_personal")
    op.drop_column("organizations", "max_members")
    op.drop_column("organizations", "settings")
    op.drop_column("organizations", "tax_id")
    op.drop_column("organizations", "billing_address")
    op.drop_column("organizations", "billing_name")
    op.drop_column("organizations", "billing_email")
    op.drop_column("organizations", "timezone")
    op.drop_column("organizations", "locale")
    op.drop_column("organizations", "domain")
    op.drop_column("organizations", "branding")
    op.drop_column("organizations", "logo_url")
    op.drop_column("organizations", "slug")

    # Remove user columns
    op.drop_column("user", "last_login_ip")
    op.drop_column("user", "last_login")
    op.drop_column("user", "timezone")
    op.drop_column("user", "language")
    op.drop_column("user", "locked_until")
    op.drop_column("user", "failed_login_attempts")
    op.drop_column("user", "password_expires_at")
    op.drop_column("user", "password_changed_at")
    op.drop_column("user", "mfa_secret")
    op.drop_column("user", "mfa_type")
    op.drop_column("user", "mfa_enabled")
    op.drop_column("user", "verification_token_expires")
    op.drop_column("user", "verification_token")
    op.drop_column("user", "phone_verified")
    op.drop_column("user", "email_verified")
    op.drop_column("user", "status")
    op.drop_column("user", "account_type")
    op.drop_column("user", "bio")
    op.drop_column("user", "department")
    op.drop_column("user", "job_title")
    op.drop_column("user", "avatar_url")
    op.drop_column("user", "username")
    op.drop_column("user", "phone")
