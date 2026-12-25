"""Link dashboard rows to their organization and person, so they disappear together

Revision ID: integrity_001
Revises: security_001
Create Date: 2026-12-25 00:00:00.000000

"""

from collections.abc import Sequence

from alembic import op

revision: str = "integrity_001"
down_revision: str | None = "security_001"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

# table, column, points to, what happens to the row when that is deleted
LINKS = [
    *((table, "org_id", "organizations", "CASCADE") for table in (
        "activity_logs", "automation_metrics", "campaign_metrics", "channel_metrics",
        "kpi_snapshots", "notifications", "task_items", "usage_metrics",
    )),
    ("activity_logs", "user_id", "user", "SET NULL"),
    ("notifications", "user_id", "user", "CASCADE"),
    ("task_items", "user_id", "user", "CASCADE"),
    ("invoices", "coupon_id", "coupons", "SET NULL"),
]
REQUIRED = [("invitations", "role", "member"), ("invitations", "status", "pending"), ("security_events", "severity", "info")]


def upgrade() -> None:
    for table, column, target, rule in LINKS:
        # Rows whose organization or person is already gone cannot be linked. Nobody can open them any more.
        lost = f'{column} IS NOT NULL AND NOT EXISTS (SELECT 1 FROM "{target}" t WHERE t.id = {table}.{column})'
        op.execute(f"DELETE FROM {table} WHERE {lost}" if rule == "CASCADE" else f"UPDATE {table} SET {column} = NULL WHERE {lost}")
        op.create_foreign_key(f"fk_{table}_{column}", table, target, [column], ["id"], ondelete=rule)
    for table, column, value in REQUIRED:
        op.execute(f"UPDATE {table} SET {column} = '{value}' WHERE {column} IS NULL")
        op.alter_column(table, column, nullable=False)


def downgrade() -> None:
    for table, column, _ in REQUIRED:
        op.alter_column(table, column, nullable=True)
    for table, column, _, _ in LINKS:
        op.drop_constraint(f"fk_{table}_{column}", table, type_="foreignkey")
