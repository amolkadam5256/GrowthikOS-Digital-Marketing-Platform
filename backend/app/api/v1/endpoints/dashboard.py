"""Dashboard analytics API endpoints – serves real data for all dashboard screens."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.core.dependencies import get_current_active_user
from app.modules.users.models import User
from app.modules.dashboard import crud
from app.modules.dashboard.schemas import (
    DashboardOverview, KpiSnapshotInDB, ActivityLogInDB, ActivityLogCreate,
    TaskItemInDB, TaskItemCreate, TaskItemUpdate,
    UsageMetricInDB, NotificationInDB, NotificationCreate,
    ChannelMetricInDB, CampaignMetricInDB, AutomationMetricInDB,
)

router = APIRouter()


async def _get_org_id(db: AsyncSession, user: User) -> int:
    """Get the user's primary organization ID."""
    from sqlalchemy import select
    from app.modules.organizations.models import OrganizationMember
    result = await db.execute(
        select(OrganizationMember.org_id).where(OrganizationMember.user_id == user.id).limit(1)
    )
    org_id = result.scalars().first()
    if not org_id:
        raise HTTPException(status_code=404, detail="No organization found for user")
    return org_id


# ── Overview (all data in one call) ──────────────────────────────────────────
@router.get("/overview", response_model=DashboardOverview)
async def get_dashboard_overview(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Return complete dashboard data: KPIs, activities, tasks, usage, notifications, metrics."""
    org_id = await _get_org_id(db, user)
    kpis = await crud.get_kpis(db, org_id)
    activities = await crud.get_activities(db, org_id)
    tasks = await crud.get_tasks(db, org_id, user.id)
    usage = await crud.get_usage_metrics(db, org_id)
    notifications = await crud.get_notifications(db, org_id, user.id)
    unread = await crud.get_unread_count(db, org_id, user.id)
    channel_metrics = await crud.get_channel_metrics(db, org_id)
    campaign_metrics = await crud.get_campaign_metrics(db, org_id)
    automation_metrics = await crud.get_automation_metrics(db, org_id)

    return DashboardOverview(
        kpis=[KpiSnapshotInDB.model_validate(k) for k in kpis],
        activities=[ActivityLogInDB.model_validate(a) for a in activities],
        tasks=[TaskItemInDB.model_validate(t) for t in tasks],
        usage=[UsageMetricInDB.model_validate(u) for u in usage],
        notifications=[NotificationInDB.model_validate(n) for n in notifications],
        channel_metrics=[ChannelMetricInDB.model_validate(c) for c in channel_metrics],
        campaign_metrics=[CampaignMetricInDB.model_validate(c) for c in campaign_metrics],
        automation_metrics=[AutomationMetricInDB.model_validate(a) for a in automation_metrics],
        unread_notification_count=unread,
    )


# ── KPIs ─────────────────────────────────────────────────────────────────────
@router.get("/kpis", response_model=list[KpiSnapshotInDB])
async def list_kpis(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(db, user)
    return await crud.get_kpis(db, org_id)


# ── Activities ───────────────────────────────────────────────────────────────
@router.get("/activities", response_model=list[ActivityLogInDB])
async def list_activities(
    limit: int = 20,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(db, user)
    return await crud.get_activities(db, org_id, limit)


@router.post("/activities", response_model=ActivityLogInDB, status_code=status.HTTP_201_CREATED)
async def create_activity(
    data: ActivityLogCreate,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(db, user)
    return await crud.create_activity(db, org_id, user.id, data)


# ── Tasks ────────────────────────────────────────────────────────────────────
@router.get("/tasks", response_model=list[TaskItemInDB])
async def list_tasks(
    include_completed: bool = False,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(db, user)
    return await crud.get_tasks(db, org_id, user.id, include_completed)


@router.post("/tasks", response_model=TaskItemInDB, status_code=status.HTTP_201_CREATED)
async def create_task(
    data: TaskItemCreate,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(db, user)
    return await crud.create_task(db, org_id, user.id, data)


@router.patch("/tasks/{task_id}", response_model=TaskItemInDB)
async def update_task(
    task_id: int,
    data: TaskItemUpdate,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    from sqlalchemy import select
    from app.modules.dashboard.models import TaskItem
    result = await db.execute(select(TaskItem).where(TaskItem.id == task_id, TaskItem.user_id == user.id))
    task = result.scalars().first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return await crud.update_task(db, task, data)


@router.delete("/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(
    task_id: int,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    from sqlalchemy import select
    from app.modules.dashboard.models import TaskItem
    result = await db.execute(select(TaskItem).where(TaskItem.id == task_id, TaskItem.user_id == user.id))
    task = result.scalars().first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    await crud.delete_task(db, task_id)


# ── Usage ────────────────────────────────────────────────────────────────────
@router.get("/usage", response_model=list[UsageMetricInDB])
async def list_usage(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(db, user)
    return await crud.get_usage_metrics(db, org_id)


# ── Notifications ────────────────────────────────────────────────────────────
@router.get("/notifications", response_model=list[NotificationInDB])
async def list_notifications(
    limit: int = 50,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(db, user)
    return await crud.get_notifications(db, org_id, user.id, limit)


@router.get("/notifications/unread-count")
async def get_unread_count(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(db, user)
    count = await crud.get_unread_count(db, org_id, user.id)
    return {"unread_count": count}


@router.post("/notifications", response_model=NotificationInDB, status_code=status.HTTP_201_CREATED)
async def create_notification(
    data: NotificationCreate,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(db, user)
    return await crud.create_notification(db, org_id, user.id, data)


@router.post("/notifications/{notif_id}/read", status_code=status.HTTP_204_NO_CONTENT)
async def mark_notification_read(
    notif_id: int,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    await crud.mark_notification_read(db, notif_id, user.id)


@router.post("/notifications/read-all", status_code=status.HTTP_204_NO_CONTENT)
async def mark_all_read(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(db, user)
    await crud.mark_all_notifications_read(db, org_id, user.id)


@router.delete("/notifications/{notif_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_notification(
    notif_id: int,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    await crud.delete_notification(db, notif_id, user.id)


# ── Channel Metrics ──────────────────────────────────────────────────────────
@router.get("/channels/{channel_type}", response_model=list[ChannelMetricInDB])
async def get_channel_data(
    channel_type: str,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(db, user)
    return await crud.get_channel_metrics(db, org_id, channel_type)


# ── Campaign Metrics ─────────────────────────────────────────────────────────
@router.get("/campaigns", response_model=list[CampaignMetricInDB])
async def get_campaign_data(
    status_filter: str | None = None,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(db, user)
    return await crud.get_campaign_metrics(db, org_id, status_filter)


# ── Automation Metrics ───────────────────────────────────────────────────────
@router.get("/automations", response_model=list[AutomationMetricInDB])
async def get_automation_data(
    channel_type: str | None = None,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(db, user)
    return await crud.get_automation_metrics(db, org_id, channel_type)
