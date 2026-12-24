"""Enterprise Module Framework – API Endpoints.

FastAPI router for the module framework. Provides endpoints for:
- Module registry (CRUD, stats, health)
- Module settings (per-org)
- Module activities (audit trail)
- Module notifications (CRUD, mark read)
- Module files (upload, list, delete)
- Module file folders (CRUD)
"""

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import (
    ensure_org_access,
    get_current_active_superuser,
    get_current_active_user,
    get_current_org_id,
    get_membership,
    org_with,
)
from app.database import get_db
from app.modules.users.models import User

from . import crud, schemas

# Every endpoint here needs a signed-in user.
router = APIRouter(dependencies=[Depends(get_current_active_user)])


async def get_current_user_id(user: User = Depends(get_current_active_user)) -> int:
    return user.id


async def _ensure_folder(db: AsyncSession, folder_id: Optional[int], org_id: int) -> None:
    if folder_id is not None and not await crud.folder_in_org(db, folder_id, org_id):
        raise HTTPException(status_code=404, detail="Folder not found")


# ── Module Registry ─────────────────────────────────────────────────────────
@router.post("/registry", response_model=schemas.ModuleRegistryResponse, status_code=201, dependencies=[Depends(get_current_active_superuser)])
async def register_module(
    data: schemas.ModuleRegistryCreate,
    db: AsyncSession = Depends(get_db),
):
    """Register a new module in the system."""
    existing = await crud.get_module_by_slug(db, data.slug)
    if existing:
        raise HTTPException(status_code=409, detail=f"Module '{data.slug}' already registered")
    return await crud.create_module(db, data)


@router.get("/registry", response_model=list[schemas.ModuleRegistryResponse])
async def list_modules(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    status: Optional[str] = None,
    category: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
):
    """List all registered modules."""
    return await crud.list_modules(db, skip=skip, limit=limit, status=status, category=category)


@router.get("/registry/stats", response_model=schemas.ModuleStatsResponse)
async def module_stats(db: AsyncSession = Depends(get_db)):
    """Get module registry statistics."""
    total = await crud.count_modules(db)
    active = await crud.count_modules(db, status="active")
    locked = await crud.count_modules(db, status="locked")
    disabled = await crud.count_modules(db, status="disabled")
    error = await crud.count_modules(db, status="error")
    return schemas.ModuleStatsResponse(
        total_modules=total,
        active=active,
        locked=locked,
        disabled=disabled,
        coming_soon=0,
        error=error,
    )


@router.get("/registry/{slug}", response_model=schemas.ModuleRegistryResponse)
async def get_module(slug: str, db: AsyncSession = Depends(get_db)):
    """Get a module by slug."""
    module = await crud.get_module_by_slug(db, slug)
    if not module:
        raise HTTPException(status_code=404, detail=f"Module '{slug}' not found")
    return module


@router.patch("/registry/{module_id}", response_model=schemas.ModuleRegistryResponse, dependencies=[Depends(get_current_active_superuser)])
async def update_module(
    module_id: int,
    data: schemas.ModuleRegistryUpdate,
    db: AsyncSession = Depends(get_db),
):
    """Update a module's metadata."""
    module = await crud.update_module(db, module_id, data)
    if not module:
        raise HTTPException(status_code=404, detail="Module not found")
    return module


@router.delete("/registry/{module_id}", status_code=204, dependencies=[Depends(get_current_active_superuser)])
async def delete_module(module_id: int, db: AsyncSession = Depends(get_db)):
    """Unregister a module."""
    deleted = await crud.delete_module(db, module_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Module not found")


# ── Module Settings ─────────────────────────────────────────────────────────
@router.get("/{module_id}/settings", response_model=schemas.ModuleSettingsResponse)
async def get_settings(
    module_id: int,
    org_id: int = Query(...),
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get module settings for an organization."""
    await ensure_org_access(db, user, org_id)
    settings = await crud.get_module_settings(db, module_id, org_id)
    if not settings:
        raise HTTPException(status_code=404, detail="Settings not found")
    return settings


@router.put("/{module_id}/settings", response_model=schemas.ModuleSettingsResponse)
async def upsert_settings(
    module_id: int,
    data: schemas.ModuleSettingsUpdate,
    org_id: int = Query(...),
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create or update module settings for an organization."""
    await ensure_org_access(db, user, org_id, "modules.manage")
    return await crud.upsert_module_settings(db, module_id, org_id, data, user.id)


# ── Module Activities ───────────────────────────────────────────────────────
@router.post("/{module_id}/activities", response_model=schemas.ModuleActivityResponse, status_code=201)
async def create_activity(
    module_id: int,
    data: schemas.ModuleActivityCreate,
    user_id: int = Depends(get_current_user_id),
    org_id: int = Depends(org_with("campaigns.write")),
    db: AsyncSession = Depends(get_db),
):
    """Log a module activity."""
    return await crud.create_activity(db, data, user_id=user_id, org_id=org_id)


@router.get("/{module_id}/activities", response_model=list[schemas.ModuleActivityResponse])
async def list_activities(
    module_id: int,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    action: Optional[str] = None,
    org_id: int = Depends(get_current_org_id),
    db: AsyncSession = Depends(get_db),
):
    """List module activities."""
    return await crud.list_activities(db, module_id, org_id, skip=skip, limit=limit, action=action)


# ── Module Notifications ────────────────────────────────────────────────────
@router.post("/{module_id}/notifications", response_model=schemas.ModuleNotificationResponse, status_code=201)
async def create_notification(
    module_id: int,
    data: schemas.ModuleNotificationCreate,
    org_id: int = Depends(org_with("campaigns.write")),
    db: AsyncSession = Depends(get_db),
):
    """Create a module notification."""
    if await get_membership(db, org_id, data.user_id) is None:
        raise HTTPException(status_code=404, detail="User not found")
    return await crud.create_notification(db, data, org_id)


@router.get("/{module_id}/notifications", response_model=list[schemas.ModuleNotificationResponse])
async def list_notifications(
    module_id: int,
    unread_only: bool = Query(False),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    user_id: int = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """List module notifications for the current user."""
    return await crud.list_notifications(db, user_id, module_id=module_id, unread_only=unread_only, skip=skip, limit=limit)


@router.get("/{module_id}/notifications/unread-count")
async def unread_notification_count(
    module_id: int,
    user_id: int = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Get unread notification count."""
    count = await crud.count_unread_notifications(db, user_id, module_id=module_id)
    return {"count": count}


@router.patch("/notifications/{notification_id}/read", response_model=schemas.ModuleNotificationResponse)
async def mark_notification_read(
    notification_id: int,
    user_id: int = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Mark a notification as read."""
    notification = await crud.mark_notification_read(db, notification_id, user_id)
    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found")
    return notification


@router.post("/{module_id}/notifications/mark-all-read")
async def mark_all_read(
    module_id: int,
    user_id: int = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Mark all notifications as read for a module."""
    count = await crud.mark_all_notifications_read(db, user_id, module_id=module_id)
    return {"marked": count}


# ── Module Files ────────────────────────────────────────────────────────────
@router.post("/{module_id}/files", response_model=schemas.ModuleFileResponse, status_code=201)
async def upload_file(
    module_id: int,
    file_name: str = Query(...),
    file_size: int = Query(...),
    mime_type: str = Query(...),
    storage_path: str = Query(...),
    folder_id: Optional[int] = None,
    uploaded_by: int = Depends(get_current_user_id),
    org_id: int = Depends(org_with("campaigns.write")),
    db: AsyncSession = Depends(get_db),
):
    """Register an uploaded file."""
    await _ensure_folder(db, folder_id, org_id)
    data = schemas.ModuleFileCreate(
        module_id=module_id,
        file_name=file_name,
        file_size=file_size,
        mime_type=mime_type,
        storage_path=storage_path,
        folder_id=folder_id,
    )
    return await crud.create_file(db, data, org_id, uploaded_by=uploaded_by)


@router.get("/{module_id}/files", response_model=list[schemas.ModuleFileResponse])
async def list_files(
    module_id: int,
    folder_id: Optional[int] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    org_id: int = Depends(get_current_org_id),
    db: AsyncSession = Depends(get_db),
):
    """List module files."""
    return await crud.list_files(db, module_id, org_id, folder_id=folder_id, skip=skip, limit=limit)


@router.delete("/{module_id}/files/{file_id}", status_code=204)
async def delete_file(
    module_id: int,
    file_id: int,
    org_id: int = Depends(org_with("campaigns.write")),
    db: AsyncSession = Depends(get_db),
):
    """Delete a module file."""
    deleted = await crud.delete_file(db, file_id, org_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="File not found")


# ── Module File Folders ─────────────────────────────────────────────────────
@router.post("/{module_id}/folders", response_model=schemas.ModuleFileFolderResponse, status_code=201)
async def create_folder(
    module_id: int,
    data: schemas.ModuleFileFolderCreate,
    org_id: int = Depends(org_with("campaigns.write")),
    db: AsyncSession = Depends(get_db),
):
    """Create a file folder."""
    await _ensure_folder(db, data.parent_id, org_id)
    return await crud.create_folder(db, data, org_id)


@router.get("/{module_id}/folders", response_model=list[schemas.ModuleFileFolderResponse])
async def list_folders(
    module_id: int,
    parent_id: Optional[int] = None,
    org_id: int = Depends(get_current_org_id),
    db: AsyncSession = Depends(get_db),
):
    """List file folders."""
    return await crud.list_folders(db, module_id, org_id, parent_id=parent_id)


@router.delete("/{module_id}/folders/{folder_id}", status_code=204)
async def delete_folder(
    module_id: int,
    folder_id: int,
    org_id: int = Depends(org_with("campaigns.write")),
    db: AsyncSession = Depends(get_db),
):
    """Delete a file folder."""
    deleted = await crud.delete_folder(db, folder_id, org_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Folder not found")
