"""Dashboard analytics CRUD operations."""

from sqlalchemy import select, update, delete, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.dashboard.models import (
    KpiSnapshot, ActivityLog, TaskItem, UsageMetric,
    Notification, ChannelMetric, CampaignMetric, AutomationMetric
)
from app.modules.dashboard.schemas import (
    ActivityLogCreate, TaskItemCreate, TaskItemUpdate,
    NotificationCreate, UsageMetricUpdate
)


# ── KPIs ─────────────────────────────────────────────────────────────────────
async def get_kpis(db: AsyncSession, org_id: int) -> list[KpiSnapshot]:
    result = await db.execute(
        select(KpiSnapshot)
        .where(KpiSnapshot.org_id == org_id)
        .order_by(KpiSnapshot.recorded_at.desc())
    )
    return list(result.scalars().all())


async def upsert_kpi(
    db: AsyncSession, org_id: int, metric_key: str,
    metric_value: float, metric_label: str | None = None,
    delta_pct: float | None = None, status_label: str | None = None,
    sparkline: list[float] | None = None
) -> KpiSnapshot:
    result = await db.execute(
        select(KpiSnapshot).where(
            KpiSnapshot.org_id == org_id,
            KpiSnapshot.metric_key == metric_key
        )
    )
    kpi = result.scalars().first()
    if kpi:
        kpi.metric_value = metric_value
        kpi.metric_label = metric_label
        kpi.delta_pct = delta_pct
        kpi.status_label = status_label
        kpi.sparkline = sparkline
    else:
        kpi = KpiSnapshot(
            org_id=org_id, metric_key=metric_key, metric_value=metric_value,
            metric_label=metric_label, delta_pct=delta_pct,
            status_label=status_label, sparkline=sparkline
        )
        db.add(kpi)
    await db.flush()
    return kpi


# ── Activities ───────────────────────────────────────────────────────────────
async def get_activities(db: AsyncSession, org_id: int, limit: int = 20) -> list[ActivityLog]:
    result = await db.execute(
        select(ActivityLog)
        .where(ActivityLog.org_id == org_id)
        .order_by(ActivityLog.created_at.desc())
        .limit(limit)
    )
    return list(result.scalars().all())


async def create_activity(db: AsyncSession, org_id: int, user_id: int, data: ActivityLogCreate) -> ActivityLog:
    activity = ActivityLog(
        org_id=org_id, user_id=user_id,
        action=data.action, description=data.description,
        icon_key=data.icon_key, metadata_json=data.metadata_json
    )
    db.add(activity)
    await db.flush()
    return activity


# ── Tasks ────────────────────────────────────────────────────────────────────
async def get_tasks(db: AsyncSession, org_id: int, user_id: int, include_completed: bool = False) -> list[TaskItem]:
    query = select(TaskItem).where(TaskItem.org_id == org_id, TaskItem.user_id == user_id)
    if not include_completed:
        query = query.where(TaskItem.is_completed == False)
    query = query.order_by(TaskItem.created_at.desc())
    result = await db.execute(query)
    return list(result.scalars().all())


async def create_task(db: AsyncSession, org_id: int, user_id: int, data: TaskItemCreate) -> TaskItem:
    task = TaskItem(org_id=org_id, user_id=user_id, title=data.title, due_date=data.due_date, module_slug=data.module_slug)
    db.add(task)
    await db.flush()
    return task


async def update_task(db: AsyncSession, task: TaskItem, data: TaskItemUpdate) -> TaskItem:
    updates = data.model_dump(exclude_unset=True)
    if updates.get("title", "") is None:  # A task keeps its title.
        del updates["title"]
    for key, value in updates.items():
        setattr(task, key, value)
    await db.flush()
    return task


async def delete_task(db: AsyncSession, task_id: int) -> None:
    await db.execute(delete(TaskItem).where(TaskItem.id == task_id))


# ── Usage ────────────────────────────────────────────────────────────────────
async def get_usage_metrics(db: AsyncSession, org_id: int) -> list[UsageMetric]:
    result = await db.execute(
        select(UsageMetric).where(UsageMetric.org_id == org_id).order_by(UsageMetric.metric_key)
    )
    return list(result.scalars().all())


async def upsert_usage(
    db: AsyncSession, org_id: int, metric_key: str,
    metric_label: str, used: int, total_limit: int, unit: str
) -> UsageMetric:
    result = await db.execute(
        select(UsageMetric).where(UsageMetric.org_id == org_id, UsageMetric.metric_key == metric_key)
    )
    metric = result.scalars().first()
    if metric:
        metric.used = used
        metric.total_limit = total_limit
        metric.metric_label = metric_label
        metric.unit = unit
    else:
        metric = UsageMetric(
            org_id=org_id, metric_key=metric_key, metric_label=metric_label,
            used=used, total_limit=total_limit, unit=unit
        )
        db.add(metric)
    await db.flush()
    return metric


# ── Notifications ────────────────────────────────────────────────────────────
async def get_notifications(db: AsyncSession, org_id: int, user_id: int, limit: int = 50) -> list[Notification]:
    result = await db.execute(
        select(Notification)
        .where(Notification.org_id == org_id, Notification.user_id == user_id)
        .order_by(Notification.created_at.desc())
        .limit(limit)
    )
    return list(result.scalars().all())


async def get_unread_count(db: AsyncSession, org_id: int, user_id: int) -> int:
    result = await db.execute(
        select(func.count(Notification.id))
        .where(Notification.org_id == org_id, Notification.user_id == user_id, Notification.is_read == False)
    )
    return result.scalar() or 0


async def create_notification(db: AsyncSession, org_id: int, user_id: int, data: NotificationCreate) -> Notification:
    notif = Notification(
        org_id=org_id, user_id=user_id,
        type=data.type, title=data.title, message=data.message, action_url=data.action_url
    )
    db.add(notif)
    await db.flush()
    return notif


async def mark_notification_read(db: AsyncSession, notif_id: int, user_id: int) -> None:
    await db.execute(update(Notification).where(Notification.id == notif_id, Notification.user_id == user_id).values(is_read=True))


async def mark_all_notifications_read(db: AsyncSession, org_id: int, user_id: int) -> None:
    await db.execute(
        update(Notification)
        .where(Notification.org_id == org_id, Notification.user_id == user_id, Notification.is_read == False)
        .values(is_read=True)
    )


async def delete_notification(db: AsyncSession, notif_id: int, user_id: int) -> None:
    await db.execute(delete(Notification).where(Notification.id == notif_id, Notification.user_id == user_id))


# ── Channel Metrics ──────────────────────────────────────────────────────────
async def get_channel_metrics(db: AsyncSession, org_id: int, channel_type: str | None = None) -> list[ChannelMetric]:
    query = select(ChannelMetric).where(ChannelMetric.org_id == org_id)
    if channel_type:
        query = query.where(ChannelMetric.channel_type == channel_type)
    query = query.order_by(ChannelMetric.recorded_at.desc())
    result = await db.execute(query)
    return list(result.scalars().all())


# ── Campaign Metrics ─────────────────────────────────────────────────────────
async def get_campaign_metrics(db: AsyncSession, org_id: int, status: str | None = None) -> list[CampaignMetric]:
    query = select(CampaignMetric).where(CampaignMetric.org_id == org_id)
    if status:
        query = query.where(CampaignMetric.status == status)
    query = query.order_by(CampaignMetric.created_at.desc())
    result = await db.execute(query)
    return list(result.scalars().all())


# ── Automation Metrics ───────────────────────────────────────────────────────
async def get_automation_metrics(db: AsyncSession, org_id: int, channel_type: str | None = None) -> list[AutomationMetric]:
    query = select(AutomationMetric).where(AutomationMetric.org_id == org_id)
    if channel_type:
        query = query.where(AutomationMetric.channel_type == channel_type)
    result = await db.execute(query)
    return list(result.scalars().all())
