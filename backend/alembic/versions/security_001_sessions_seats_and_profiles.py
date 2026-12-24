"""Sessions tied to devices, seat and device limits, staff, credits, company profile

Revision ID: security_001
Revises: whatsapp_001
Create Date: 2026-12-24 00:00:00.000000

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

from app.core.client import normalize_phone

revision: str = "security_001"
down_revision: Union[str, None] = "whatsapp_001"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

COMPANY = [
    ("industry", sa.String(100)), ("website", sa.String(255)), ("team_size", sa.String(30)),
    ("account_handlers", sa.Integer()), ("marketing_budget", sa.String(30)), ("annual_revenue", sa.String(30)),
]


def _tidy_logins() -> None:
    """Store emails in lower case and phones in one form, stopping if two accounts would collide."""
    db = op.get_bind()
    rows = db.execute(sa.text('SELECT id, email, phone FROM "user" ORDER BY id')).all()
    for column, clean in (("email", lambda v: v.strip().lower()), ("phone", normalize_phone)):
        seen: dict[str, int] = {}
        for row in rows:
            old = getattr(row, column)
            new = clean(old) if old else None
            if old and new is None:
                raise RuntimeError(f"User {row.id} has a {column} that is not valid. Correct or empty it, then run this again.")
            if new in seen:
                raise RuntimeError(f"Users {seen[new]} and {row.id} share one {column}. Change one of them, then run this again.")
            if new:
                seen[new] = row.id
            if new != old:
                db.execute(sa.text(f'UPDATE "user" SET {column} = :new WHERE id = :id'), {"new": new, "id": row.id})


def upgrade() -> None:
    op.execute("UPDATE \"user\" SET phone = NULL WHERE trim(phone) = ''")
    _tidy_logins()
    op.alter_column("user", "email", existing_type=sa.String(255), nullable=True)
    op.drop_index("ix_user_phone", table_name="user", if_exists=True)
    op.create_index("ix_user_phone", "user", ["phone"], unique=True)
    op.add_column("user", sa.Column("has_password", sa.Boolean(), nullable=False, server_default=sa.text("true")))
    op.add_column("user", sa.Column("birth_year", sa.Integer(), nullable=True))

    for name, kind in COMPANY:
        op.add_column("organizations", sa.Column(name, kind, nullable=True))

    op.add_column("billing_plans", sa.Column("max_devices_per_user", sa.Integer(), nullable=False, server_default="1"))

    op.add_column("subscriptions", sa.Column("paid_until", sa.DateTime(timezone=True), nullable=True))
    op.add_column("subscriptions", sa.Column("created_by", sa.Integer(), nullable=True))
    op.create_foreign_key("fk_subscription_creator", "subscriptions", "user", ["created_by"], ["id"], ondelete="SET NULL")
    op.execute(
        "UPDATE subscriptions s SET paid_until = current_period_end WHERE EXISTS "
        "(SELECT 1 FROM invoices i WHERE i.subscription_id = s.id AND i.status = 'paid')"
    )

    op.add_column("user_sessions", sa.Column("device_hash", sa.String(64), nullable=True))
    op.add_column("user_sessions", sa.Column("remember", sa.Boolean(), nullable=False, server_default=sa.text("false")))
    op.add_column("refresh_tokens", sa.Column("session_id", sa.Integer(), nullable=True))
    op.create_foreign_key("fk_refresh_session", "refresh_tokens", "user_sessions", ["session_id"], ["id"], ondelete="CASCADE")
    op.create_index("ix_refresh_tokens_session_id", "refresh_tokens", ["session_id"])
    # Older logins are not tied to a session, so everybody signs in once more.
    op.execute("UPDATE refresh_tokens SET is_revoked = true, revoked_at = now() WHERE is_revoked = false")
    op.execute("UPDATE user_sessions SET is_active = false")

    op.create_table(
        "platform_staff",
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("user.id", ondelete="CASCADE"), primary_key=True),
        sa.Column("permissions", sa.JSON(), nullable=False),
        sa.Column("granted_by", sa.Integer(), sa.ForeignKey("user.id", ondelete="SET NULL"), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_table(
        "credit_entries",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("org_id", sa.Integer(), sa.ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("user.id", ondelete="SET NULL"), nullable=True),
        sa.Column("amount", sa.Integer(), nullable=False),
        sa.Column("reason", sa.String(100), nullable=False),
        sa.Column("once_key", sa.String(100), nullable=True, unique=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_index("ix_credit_entries_org_id", "credit_entries", ["org_id"])
    op.create_table(
        "user_avatars",
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("user.id", ondelete="CASCADE"), primary_key=True),
        sa.Column("key", sa.String(64), nullable=False, unique=True),
        sa.Column("content_type", sa.String(30), nullable=False),
        sa.Column("data", sa.LargeBinary(), nullable=False),
    )

    # Every request looks these up, so they must not scan whole tables.
    op.create_index("ix_org_members_user", "organization_members", ["user_id", "status"], if_not_exists=True)
    op.create_index("ix_org_members_org", "organization_members", ["org_id", "status"], if_not_exists=True)


def downgrade() -> None:
    op.drop_index("ix_org_members_org", table_name="organization_members")
    op.drop_index("ix_org_members_user", table_name="organization_members")
    for table in ("user_avatars", "credit_entries", "platform_staff"):
        op.drop_table(table)
    op.drop_index("ix_refresh_tokens_session_id", table_name="refresh_tokens")
    op.drop_constraint("fk_refresh_session", "refresh_tokens", type_="foreignkey")
    op.drop_column("refresh_tokens", "session_id")
    op.drop_column("user_sessions", "remember")
    op.drop_column("user_sessions", "device_hash")
    op.drop_constraint("fk_subscription_creator", "subscriptions", type_="foreignkey")
    op.drop_column("subscriptions", "created_by")
    op.drop_column("subscriptions", "paid_until")
    op.drop_column("billing_plans", "max_devices_per_user")
    for name, _ in reversed(COMPANY):
        op.drop_column("organizations", name)
    op.drop_column("user", "birth_year")
    op.drop_column("user", "has_password")
    op.drop_index("ix_user_phone", table_name="user")
    op.create_index("ix_user_phone", "user", ["phone"])
    # Accounts that only have a phone cannot exist in the older version.
    op.alter_column("user", "email", existing_type=sa.String(255), nullable=False)
