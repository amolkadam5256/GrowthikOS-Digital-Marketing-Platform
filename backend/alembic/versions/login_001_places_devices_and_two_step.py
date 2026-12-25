"""Place and device of a login, and the second sign-in step

Revision ID: login_001
Revises: integrity_001
Create Date: 2026-12-25 12:00:00.000000

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "login_001"
down_revision: str | None = "integrity_001"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

SESSION_COLUMNS = [
    sa.Column("region", sa.String(200)),
    sa.Column("location_source", sa.String(10)),
    sa.Column("accuracy_km", sa.Integer()),
    sa.Column("is_new_device", sa.Boolean(), nullable=False, server_default="false"),
    sa.Column("is_new_place", sa.Boolean(), nullable=False, server_default="false"),
]


def upgrade() -> None:
    for column in SESSION_COLUMNS:
        op.add_column("user_sessions", column._copy())
    op.create_index("ix_session_place_age", "user_sessions", ["created_at"], postgresql_where=sa.text("location IS NOT NULL"))
    op.create_index("ix_security_ip", "security_events", ["ip_address", "created_at"])
    op.add_column("user", sa.Column("mfa_last_step", sa.Integer()))
    op.create_table(
        "known_devices",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("user.id", ondelete="CASCADE"), nullable=False),
        sa.Column("device_hash", sa.String(64), nullable=False),
        sa.Column("first_seen_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("last_seen_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.UniqueConstraint("user_id", "device_hash", name="uq_known_device"),
    )


def downgrade() -> None:
    op.drop_table("known_devices")
    # Without this version nobody can enter a code, so nobody may be asked for one.
    op.execute('UPDATE "user" SET mfa_enabled = false, mfa_type = NULL, mfa_secret = NULL')
    op.execute("DELETE FROM recovery_codes")
    op.drop_column("user", "mfa_last_step")
    op.drop_index("ix_security_ip", "security_events")
    op.drop_index("ix_session_place_age", "user_sessions")
    for column in SESSION_COLUMNS:
        op.drop_column("user_sessions", column.name)
