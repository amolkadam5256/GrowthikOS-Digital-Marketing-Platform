"""Dashboard analytics module – models for KPI tracking, activity logs, and usage metrics."""

from sqlalchemy import (
    Boolean, Column, DateTime, ForeignKey, Integer, String, Text, JSON, Float, Index
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


class KpiSnapshot(Base):
    """Point-in-time KPI measurement for dashboards."""
    __tablename__ = "kpi_snapshots"

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    metric_key = Column(String(100), nullable=False, index=True)  # revenue, visitors, conversion, etc.
    metric_value = Column(Float, nullable=False, default=0)
    metric_label = Column(String(255), nullable=True)
    delta_pct = Column(Float, nullable=True)
    status_label = Column(String(255), nullable=True)
    sparkline = Column(JSON, nullable=True)  # [42, 48, 53, ...]
    recorded_at = Column(DateTime(timezone=True), server_default=func.now())

    __table_args__ = (
        Index("ix_kpi_org_key", "org_id", "metric_key"),
    )


class ActivityLog(Base):
    """User or system activity entry for the dashboard feed."""
    __tablename__ = "activity_logs"

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="SET NULL"), nullable=True)
    action = Column(String(255), nullable=False)  # "broadcast_sent", "campaign_created", etc.
    description = Column(Text, nullable=False)
    icon_key = Column(String(50), nullable=True)  # lucide icon name
    metadata_json = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)

    user = relationship("User", foreign_keys=[user_id])


class TaskItem(Base):
    """User task / to-do item shown on dashboard."""
    __tablename__ = "task_items"

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(500), nullable=False)
    due_date = Column(String(50), nullable=True)
    module_slug = Column(String(100), nullable=True)
    is_completed = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", foreign_keys=[user_id])


class UsageMetric(Base):
    """Usage counter for billing/subscription limits."""
    __tablename__ = "usage_metrics"

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    metric_key = Column(String(100), nullable=False)  # whatsapp_messages, emails_sent, etc.
    metric_label = Column(String(255), nullable=False)
    used = Column(Integer, nullable=False, default=0)
    total_limit = Column(Integer, nullable=False, default=0)
    unit = Column(String(50), nullable=False, default="units")
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    __table_args__ = (
        Index("ix_usage_org_key", "org_id", "metric_key", unique=True),
    )


class Notification(Base):
    """User notification entry."""
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="CASCADE"), nullable=False)
    type = Column(String(20), nullable=False, default="info")  # info, success, warning, error
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    is_read = Column(Boolean, default=False)
    action_url = Column(String(500), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)

    user = relationship("User", foreign_keys=[user_id])


class ChannelMetric(Base):
    """Channel-level analytics data point."""
    __tablename__ = "channel_metrics"

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    channel_type = Column(String(50), nullable=False)  # whatsapp, email, seo, etc.
    metric_date = Column(String(10), nullable=False)  # "Mon", "2024-01-15", etc.
    sent = Column(Integer, default=0)
    delivered = Column(Integer, default=0)
    opened = Column(Integer, default=0)
    clicked = Column(Integer, default=0)
    read_count = Column(Integer, default=0)
    recorded_at = Column(DateTime(timezone=True), server_default=func.now())

    __table_args__ = (
        Index("ix_channel_org_type", "org_id", "channel_type"),
    )


class CampaignMetric(Base):
    """Campaign-level performance data."""
    __tablename__ = "campaign_metrics"

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(255), nullable=False)
    channel = Column(String(100), nullable=False)
    status = Column(String(50), nullable=False, default="scheduled")  # running, scheduled, completed
    sent = Column(Integer, default=0)
    total = Column(Integer, default=0)
    spend = Column(Float, default=0)
    leads = Column(Integer, default=0)
    roas = Column(Float, default=0)
    open_rate = Column(String(20), nullable=True)
    click_rate = Column(String(20), nullable=True)
    delivery_rate = Column(String(20), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class AutomationMetric(Base):
    """Automation workflow performance data."""
    __tablename__ = "automation_metrics"

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    channel_type = Column(String(50), nullable=False)  # whatsapp, email
    name = Column(String(255), nullable=False)
    status = Column(String(50), nullable=False, default="active")  # active, paused
    triggers = Column(Integer, default=0)
    today = Column(Integer, default=0)
    enrolled = Column(Integer, default=0)
    steps = Column(Integer, default=0)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
