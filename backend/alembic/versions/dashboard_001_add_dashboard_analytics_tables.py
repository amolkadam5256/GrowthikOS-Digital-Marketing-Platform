"""add dashboard analytics tables

Revision ID: dashboard_001
Revises: onboarding_001
Create Date: 2024-01-01 00:00:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = 'dashboard_001'
down_revision: Union[str, None] = 'onboarding_001'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'kpi_snapshots',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('org_id', sa.Integer(), nullable=False),
        sa.Column('metric_key', sa.String(100), nullable=False),
        sa.Column('metric_value', sa.Float(), nullable=False, server_default='0'),
        sa.Column('metric_label', sa.String(255), nullable=True),
        sa.Column('delta_pct', sa.Float(), nullable=True),
        sa.Column('status_label', sa.String(255), nullable=True),
        sa.Column('sparkline', sa.JSON(), nullable=True),
        sa.Column('recorded_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index('ix_kpi_snapshots_metric_key', 'kpi_snapshots', ['metric_key'])
    op.create_index('ix_kpi_org_key', 'kpi_snapshots', ['org_id', 'metric_key'])

    op.create_table(
        'activity_logs',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('org_id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=True),
        sa.Column('action', sa.String(255), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('icon_key', sa.String(50), nullable=True),
        sa.Column('metadata_json', sa.JSON(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index('ix_activity_logs_created_at', 'activity_logs', ['created_at'])

    op.create_table(
        'task_items',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('org_id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('title', sa.String(500), nullable=False),
        sa.Column('due_date', sa.String(50), nullable=True),
        sa.Column('module_slug', sa.String(100), nullable=True),
        sa.Column('is_completed', sa.Boolean(), server_default='0'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.PrimaryKeyConstraint('id'),
    )

    op.create_table(
        'usage_metrics',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('org_id', sa.Integer(), nullable=False),
        sa.Column('metric_key', sa.String(100), nullable=False),
        sa.Column('metric_label', sa.String(255), nullable=False),
        sa.Column('used', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('total_limit', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('unit', sa.String(50), nullable=False, server_default='units'),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index('ix_usage_org_key', 'usage_metrics', ['org_id', 'metric_key'], unique=True)

    op.create_table(
        'notifications',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('org_id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('type', sa.String(20), nullable=False, server_default='info'),
        sa.Column('title', sa.String(255), nullable=False),
        sa.Column('message', sa.Text(), nullable=False),
        sa.Column('is_read', sa.Boolean(), server_default='0'),
        sa.Column('action_url', sa.String(500), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index('ix_notifications_created_at', 'notifications', ['created_at'])

    op.create_table(
        'channel_metrics',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('org_id', sa.Integer(), nullable=False),
        sa.Column('channel_type', sa.String(50), nullable=False),
        sa.Column('metric_date', sa.String(10), nullable=False),
        sa.Column('sent', sa.Integer(), server_default='0'),
        sa.Column('delivered', sa.Integer(), server_default='0'),
        sa.Column('opened', sa.Integer(), server_default='0'),
        sa.Column('clicked', sa.Integer(), server_default='0'),
        sa.Column('read_count', sa.Integer(), server_default='0'),
        sa.Column('recorded_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index('ix_channel_org_type', 'channel_metrics', ['org_id', 'channel_type'])

    op.create_table(
        'campaign_metrics',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('org_id', sa.Integer(), nullable=False),
        sa.Column('name', sa.String(255), nullable=False),
        sa.Column('channel', sa.String(100), nullable=False),
        sa.Column('status', sa.String(50), nullable=False, server_default='scheduled'),
        sa.Column('sent', sa.Integer(), server_default='0'),
        sa.Column('total', sa.Integer(), server_default='0'),
        sa.Column('spend', sa.Float(), server_default='0'),
        sa.Column('leads', sa.Integer(), server_default='0'),
        sa.Column('roas', sa.Float(), server_default='0'),
        sa.Column('open_rate', sa.String(20), nullable=True),
        sa.Column('click_rate', sa.String(20), nullable=True),
        sa.Column('delivery_rate', sa.String(20), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.PrimaryKeyConstraint('id'),
    )

    op.create_table(
        'automation_metrics',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('org_id', sa.Integer(), nullable=False),
        sa.Column('channel_type', sa.String(50), nullable=False),
        sa.Column('name', sa.String(255), nullable=False),
        sa.Column('status', sa.String(50), nullable=False, server_default='active'),
        sa.Column('triggers', sa.Integer(), server_default='0'),
        sa.Column('today', sa.Integer(), server_default='0'),
        sa.Column('enrolled', sa.Integer(), server_default='0'),
        sa.Column('steps', sa.Integer(), server_default='0'),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.PrimaryKeyConstraint('id'),
    )


def downgrade() -> None:
    op.drop_table('automation_metrics')
    op.drop_table('campaign_metrics')
    op.drop_table('channel_metrics')
    op.drop_table('notifications')
    op.drop_table('usage_metrics')
    op.drop_table('task_items')
    op.drop_table('activity_logs')
    op.drop_table('kpi_snapshots')
