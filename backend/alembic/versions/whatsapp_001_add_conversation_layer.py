"""Add WhatsApp conversation layer

Revision ID: whatsapp_001
Revises: core_modules_001
Create Date: 2026-07-16 00:00:00.000000

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "whatsapp_001"
down_revision: Union[str, None] = "core_modules_001"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "whatsapp_conversations",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("org_id", sa.Integer(), nullable=False),
        sa.Column("contact_id", sa.Integer(), nullable=False),
        sa.Column("status", sa.String(), nullable=False, server_default="OPEN"),
        sa.Column("assigned_to", sa.Integer(), nullable=True),
        sa.Column("last_message_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("unread_count", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("is_pinned", sa.Boolean(), nullable=False, server_default=sa.text("false")),
        sa.Column("is_muted", sa.Boolean(), nullable=False, server_default=sa.text("false")),
        sa.Column("is_archived", sa.Boolean(), nullable=False, server_default=sa.text("false")),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(["assigned_to"], ["user.id"], ondelete="SET NULL"),
        sa.ForeignKeyConstraint(["contact_id"], ["whatsapp_contacts.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["org_id"], ["organizations.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_whatsapp_conversations_org_id", "whatsapp_conversations", ["org_id"])
    op.create_index("ix_whatsapp_conversations_contact_id", "whatsapp_conversations", ["contact_id"])

    op.create_table(
        "whatsapp_conversation_messages",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("conversation_id", sa.Integer(), nullable=False),
        sa.Column("org_id", sa.Integer(), nullable=False),
        sa.Column("direction", sa.String(), nullable=False, server_default="INBOUND"),
        sa.Column("sender_type", sa.String(), nullable=False, server_default="CUSTOMER"),
        sa.Column("body", sa.Text(), nullable=True),
        sa.Column("message_type", sa.String(), nullable=False, server_default="TEXT"),
        sa.Column("status", sa.String(), nullable=False, server_default="SENT"),
        sa.Column("external_message_id", sa.String(), nullable=True),
        sa.Column("created_by", sa.Integer(), nullable=True),
        sa.Column("sent_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(["conversation_id"], ["whatsapp_conversations.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["created_by"], ["user.id"], ondelete="SET NULL"),
        sa.ForeignKeyConstraint(["org_id"], ["organizations.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_whatsapp_conversation_messages_org_id", "whatsapp_conversation_messages", ["org_id"])
    op.create_index("ix_whatsapp_conversation_messages_conversation_id", "whatsapp_conversation_messages", ["conversation_id"])
    op.create_index("ix_whatsapp_conversation_messages_external_message_id", "whatsapp_conversation_messages", ["external_message_id"])

    op.create_table(
        "whatsapp_conversation_notes",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("conversation_id", sa.Integer(), nullable=False),
        sa.Column("org_id", sa.Integer(), nullable=False),
        sa.Column("body", sa.Text(), nullable=False),
        sa.Column("created_by", sa.Integer(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.ForeignKeyConstraint(["conversation_id"], ["whatsapp_conversations.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["created_by"], ["user.id"], ondelete="SET NULL"),
        sa.ForeignKeyConstraint(["org_id"], ["organizations.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_whatsapp_conversation_notes_org_id", "whatsapp_conversation_notes", ["org_id"])
    op.create_index("ix_whatsapp_conversation_notes_conversation_id", "whatsapp_conversation_notes", ["conversation_id"])

    op.create_table(
        "whatsapp_labels",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("org_id", sa.Integer(), nullable=False),
        sa.Column("name", sa.String(), nullable=False),
        sa.Column("color", sa.String(), nullable=False, server_default="#d90b1c"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.ForeignKeyConstraint(["org_id"], ["organizations.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_whatsapp_labels_org_id", "whatsapp_labels", ["org_id"])


def downgrade() -> None:
    op.drop_index("ix_whatsapp_labels_org_id", table_name="whatsapp_labels")
    op.drop_table("whatsapp_labels")
    op.drop_index("ix_whatsapp_conversation_notes_conversation_id", table_name="whatsapp_conversation_notes")
    op.drop_index("ix_whatsapp_conversation_notes_org_id", table_name="whatsapp_conversation_notes")
    op.drop_table("whatsapp_conversation_notes")
    op.drop_index("ix_whatsapp_conversation_messages_external_message_id", table_name="whatsapp_conversation_messages")
    op.drop_index("ix_whatsapp_conversation_messages_conversation_id", table_name="whatsapp_conversation_messages")
    op.drop_index("ix_whatsapp_conversation_messages_org_id", table_name="whatsapp_conversation_messages")
    op.drop_table("whatsapp_conversation_messages")
    op.drop_index("ix_whatsapp_conversations_contact_id", table_name="whatsapp_conversations")
    op.drop_index("ix_whatsapp_conversations_org_id", table_name="whatsapp_conversations")
    op.drop_table("whatsapp_conversations")
