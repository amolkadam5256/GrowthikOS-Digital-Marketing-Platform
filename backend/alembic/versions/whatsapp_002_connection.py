"""The connected WhatsApp number, sending queue, consent and template facts

Revision ID: whatsapp_002
Revises: crm_001
Create Date: 2026-12-25 21:00:00.000000

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "whatsapp_002"
down_revision: str | None = "crm_001"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

CHATS, BULK = "whatsapp_conversation_messages", "whatsapp_messages"


def _queue_columns(table: str) -> None:
    op.add_column(table, sa.Column("problem", sa.String(40)))
    op.add_column(table, sa.Column("tries", sa.Integer(), nullable=False, server_default="0"))
    op.add_column(table, sa.Column("try_at", sa.DateTime(timezone=True)))


def upgrade() -> None:
    op.create_table(
        "whatsapp_accounts",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("org_id", sa.Integer(), sa.ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, unique=True),
        sa.Column("waba_id", sa.String(32), nullable=False, index=True),
        sa.Column("phone_number_id", sa.String(32), nullable=False, unique=True),
        sa.Column("phone", sa.String(40), nullable=False),
        sa.Column("name", sa.String(200)),
        sa.Column("token", sa.Text(), nullable=False),
        sa.Column("status", sa.String(20), nullable=False),
        sa.Column("problem", sa.String(40)),
        sa.Column("quality", sa.String(20)),
        sa.Column("templates_synced_at", sa.DateTime(timezone=True)),
        sa.Column("connected_by", sa.Integer(), sa.ForeignKey("user.id", ondelete="SET NULL")),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )
    op.create_table(
        "whatsapp_opt_outs",
        sa.Column("org_id", sa.Integer(), sa.ForeignKey("organizations.id", ondelete="CASCADE"), primary_key=True),
        sa.Column("address", sa.String(140), primary_key=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )

    op.alter_column("whatsapp_contacts", "phone", existing_type=sa.String(), nullable=True)
    op.add_column("whatsapp_contacts", sa.Column("wa_user_id", sa.String(140)))
    op.create_unique_constraint("uq_whatsapp_contacts_org_user", "whatsapp_contacts", ["org_id", "wa_user_id"])

    op.add_column("whatsapp_templates", sa.Column("meta_id", sa.String(32)))
    op.create_index("ix_whatsapp_templates_meta_id", "whatsapp_templates", ["meta_id"])
    op.add_column("whatsapp_templates", sa.Column("reason", sa.Text()))
    op.add_column("whatsapp_templates", sa.Column("parameter_format", sa.String(20), nullable=False, server_default="POSITIONAL"))
    op.add_column("whatsapp_templates", sa.Column("examples", sa.JSON()))
    op.add_column("whatsapp_templates", sa.Column("components", sa.JSON()))
    # Nothing was ever sent to Meta before this, whatever the row says.
    op.execute("UPDATE whatsapp_templates SET status = 'DRAFT'")

    op.add_column("whatsapp_broadcasts", sa.Column("group_id", sa.Integer(), sa.ForeignKey("contact_groups.id", ondelete="SET NULL")))
    op.add_column("whatsapp_broadcasts", sa.Column("audience", sa.String(10), nullable=False, server_default="all"))
    op.add_column("whatsapp_broadcasts", sa.Column("values", sa.JSON()))
    op.add_column("whatsapp_broadcasts", sa.Column("no_name", sa.String(60)))
    op.add_column("whatsapp_broadcasts", sa.Column("problem", sa.String(40)))
    op.add_column("whatsapp_broadcasts", sa.Column("checked", sa.Boolean(), nullable=False, server_default=sa.false()))

    _queue_columns(BULK)
    op.add_column(BULK, sa.Column("external_message_id", sa.String()))
    op.create_unique_constraint("uq_whatsapp_messages_external", BULK, ["external_message_id"])
    op.create_unique_constraint("uq_whatsapp_messages_once", BULK, ["broadcast_id", "contact_id"])
    op.create_index("ix_whatsapp_messages_waiting", BULK, ["status", "id"], postgresql_where=sa.text("status IN ('PENDING', 'SENDING')"))

    op.add_column("whatsapp_conversations", sa.Column("last_inbound_at", sa.DateTime(timezone=True)))

    _queue_columns(CHATS)
    # Old rows were only notes. Without this they would be sent for real as soon as a number is connected.
    op.execute(f"UPDATE {CHATS} SET status = 'FAILED', problem = 'not_connected' WHERE status = 'QUEUED'")
    op.add_column(CHATS, sa.Column("template", sa.JSON()))
    op.add_column(CHATS, sa.Column("once_key", sa.String(64)))
    op.create_unique_constraint("uq_whatsapp_conversation_messages_once", CHATS, ["org_id", "once_key"])
    op.drop_index("ix_whatsapp_conversation_messages_external_message_id", table_name=CHATS)
    op.create_unique_constraint("uq_whatsapp_conversation_messages_external", CHATS, ["external_message_id"])
    op.create_index("ix_whatsapp_conversation_messages_waiting", CHATS, ["status", "id"], postgresql_where=sa.text("status IN ('QUEUED', 'SENDING')"))


def downgrade() -> None:
    op.drop_index("ix_whatsapp_conversation_messages_waiting", table_name=CHATS)
    op.drop_constraint("uq_whatsapp_conversation_messages_external", CHATS)
    op.create_index("ix_whatsapp_conversation_messages_external_message_id", CHATS, ["external_message_id"])
    op.drop_constraint("uq_whatsapp_conversation_messages_once", CHATS)
    for column in ("once_key", "template", "try_at", "tries", "problem"):
        op.drop_column(CHATS, column)

    op.drop_column("whatsapp_conversations", "last_inbound_at")

    op.drop_index("ix_whatsapp_messages_waiting", table_name=BULK)
    op.drop_constraint("uq_whatsapp_messages_once", BULK)
    op.drop_constraint("uq_whatsapp_messages_external", BULK)
    for column in ("external_message_id", "try_at", "tries", "problem"):
        op.drop_column(BULK, column)

    for column in ("checked", "problem", "no_name", "values", "audience", "group_id"):
        op.drop_column("whatsapp_broadcasts", column)

    op.drop_index("ix_whatsapp_templates_meta_id", table_name="whatsapp_templates")
    for column in ("components", "examples", "parameter_format", "reason", "meta_id"):
        op.drop_column("whatsapp_templates", column)

    op.drop_constraint("uq_whatsapp_contacts_org_user", "whatsapp_contacts")
    op.drop_column("whatsapp_contacts", "wa_user_id")
    # People without a number cannot live in the old table; their WhatsApp id is lost with the column above.
    op.execute("UPDATE whatsapp_contacts SET phone = '' WHERE phone IS NULL")
    op.alter_column("whatsapp_contacts", "phone", existing_type=sa.String(), nullable=False)

    op.drop_table("whatsapp_opt_outs")
    op.drop_table("whatsapp_accounts")
