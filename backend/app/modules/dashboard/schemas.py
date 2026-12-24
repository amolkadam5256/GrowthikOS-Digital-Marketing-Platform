"""Dashboard analytics Pydantic schemas."""

from __future__ import annotations
from typing import Optional, Any
from pydantic import BaseModel

from app.modules.identity.schemas import Link
from datetime import datetime


# ── KPI ──────────────────────────────────────────────────────────────────────
class KpiSnapshotInDB(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    org_id: int
    metric_key: str
    metric_value: float
    metric_label: Optional[str] = None
    delta_pct: Optional[float] = None
    status_label: Optional[str] = None
    sparkline: Optional[list[float]] = None
    recorded_at: Optional[datetime] = None


# ── Activity ─────────────────────────────────────────────────────────────────
class ActivityLogCreate(BaseModel):
    action: str
    description: str
    icon_key: Optional[str] = None
    metadata_json: Optional[dict[str, Any]] = None


class ActivityLogInDB(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    org_id: int
    user_id: Optional[int] = None
    action: str
    description: str
    icon_key: Optional[str] = None
    metadata_json: Optional[dict[str, Any]] = None
    created_at: Optional[datetime] = None


# ── Tasks ────────────────────────────────────────────────────────────────────
class TaskItemCreate(BaseModel):
    title: str
    due_date: Optional[str] = None
    module_slug: Optional[str] = None


class TaskItemUpdate(BaseModel):
    title: Optional[str] = None
    due_date: Optional[str] = None
    module_slug: Optional[str] = None
    is_completed: Optional[bool] = None


class TaskItemInDB(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    org_id: int
    user_id: int
    title: str
    due_date: Optional[str] = None
    module_slug: Optional[str] = None
    is_completed: bool
    created_at: Optional[datetime] = None


# ── Usage ────────────────────────────────────────────────────────────────────
class UsageMetricInDB(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    org_id: int
    metric_key: str
    metric_label: str
    used: int
    total_limit: int
    unit: str
    updated_at: Optional[datetime] = None


class UsageMetricUpdate(BaseModel):
    used: Optional[int] = None
    total_limit: Optional[int] = None


# ── Notifications ────────────────────────────────────────────────────────────
class NotificationCreate(BaseModel):
    type: str = "info"
    title: str
    message: str
    action_url: Link = None


class NotificationInDB(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    org_id: int
    user_id: int
    type: str
    title: str
    message: str
    is_read: bool
    action_url: Optional[str] = None
    created_at: Optional[datetime] = None


# ── Channel Metrics ──────────────────────────────────────────────────────────
class ChannelMetricInDB(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    org_id: int
    channel_type: str
    metric_date: str
    sent: int
    delivered: int
    opened: int
    clicked: int
    read_count: int
    recorded_at: Optional[datetime] = None


# ── Campaign Metrics ─────────────────────────────────────────────────────────
class CampaignMetricInDB(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    org_id: int
    name: str
    channel: str
    status: str
    sent: int
    total: int
    spend: float
    leads: int
    roas: float
    open_rate: Optional[str] = None
    click_rate: Optional[str] = None
    delivery_rate: Optional[str] = None


# ── Automation Metrics ───────────────────────────────────────────────────────
class AutomationMetricInDB(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    org_id: int
    channel_type: str
    name: str
    status: str
    triggers: int
    today: int
    enrolled: int
    steps: int


# ── Dashboard Overview ───────────────────────────────────────────────────────
class DashboardOverview(BaseModel):
    kpis: list[KpiSnapshotInDB] = []
    activities: list[ActivityLogInDB] = []
    tasks: list[TaskItemInDB] = []
    usage: list[UsageMetricInDB] = []
    notifications: list[NotificationInDB] = []
    channel_metrics: list[ChannelMetricInDB] = []
    campaign_metrics: list[CampaignMetricInDB] = []
    automation_metrics: list[AutomationMetricInDB] = []
    unread_notification_count: int = 0
