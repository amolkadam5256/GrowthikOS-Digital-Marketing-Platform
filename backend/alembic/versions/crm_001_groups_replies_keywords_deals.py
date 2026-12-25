"""Contact groups, quick replies, keyword replies and deals

Revision ID: crm_001
Revises: email_log_001
Create Date: 2026-12-25 18:00:00.000000

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "crm_001"
down_revision: str | None = "email_log_001"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def _table(name: str, *columns) -> None:
    op.create_table(
        name,
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("org_id", sa.Integer(), sa.ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False),
        *columns,
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )
    op.create_index(f"ix_{name}_org_id", name, ["org_id"])


def upgrade() -> None:
    _table(
        "contact_groups", sa.Column("name", sa.String(80), nullable=False),
        sa.UniqueConstraint("org_id", "name", name="uq_contact_groups_org_name"),
    )
    op.create_table(
        "contact_group_members",
        sa.Column("group_id", sa.Integer(), sa.ForeignKey("contact_groups.id", ondelete="CASCADE"), primary_key=True),
        sa.Column("contact_id", sa.Integer(), sa.ForeignKey("whatsapp_contacts.id", ondelete="CASCADE"), primary_key=True),
    )
    op.create_index("ix_contact_group_members_contact_id", "contact_group_members", ["contact_id"])
    _table(
        "quick_replies", sa.Column("shortcut", sa.String(40), nullable=False), sa.Column("message", sa.Text(), nullable=False),
        sa.UniqueConstraint("org_id", "shortcut", name="uq_quick_replies_org_shortcut"),
    )
    _table(
        "keyword_replies", sa.Column("keyword", sa.String(80), nullable=False), sa.Column("match", sa.String(10), nullable=False),
        sa.Column("reply", sa.Text(), nullable=False), sa.Column("active", sa.Boolean(), nullable=False),
        sa.UniqueConstraint("org_id", "keyword", "match", name="uq_keyword_replies_org_keyword"),
    )
    _table(
        "deals",
        sa.Column("contact_id", sa.Integer(), sa.ForeignKey("whatsapp_contacts.id", ondelete="SET NULL")),
        sa.Column("title", sa.String(160), nullable=False), sa.Column("stage", sa.String(12), nullable=False),
        sa.Column("value", sa.Numeric(12, 2), nullable=False),
    )
    op.create_index("ix_deals_contact_id", "deals", ["contact_id"])


def downgrade() -> None:
    for name in ("deals", "keyword_replies", "quick_replies", "contact_group_members", "contact_groups"):
        op.drop_table(name)
