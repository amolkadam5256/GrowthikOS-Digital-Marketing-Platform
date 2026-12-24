"""Enterprise Module Framework – CRUD Operations.

Generic CRUD operations for the module framework models.
"""

from typing import Any, Optional, Sequence

from sqlalchemy import select, func, delete, update
from sqlalchemy.ext.asyncio import AsyncSession

from .models import (
    ModuleRegistryRecord,
    ModuleSettingsRecord,
    ModuleActivityRecord,
    ModuleNotificationRecord,
    ModuleFileRecord,
    ModuleFileFolderRecord,
)
from .schemas import (
    ModuleRegistryCreate,
    ModuleRegistryUpdate,
    ModuleSettingsCreate,
    ModuleSettingsUpdate,
    ModuleActivityCreate,
    ModuleNotificationCreate,
    ModuleFileCreate,
    ModuleFileFolderCreate,
)


# ── Module Registry CRUD ────────────────────────────────────────────────────
async def create_module(db: AsyncSession, data: ModuleRegistryCreate) -> ModuleRegistryRecord:
    record = ModuleRegistryRecord(**data.model_dump())
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return record


async def get_module(db: AsyncSession, module_id: int) -> Optional[ModuleRegistryRecord]:
    result = await db.execute(select(ModuleRegistryRecord).where(ModuleRegistryRecord.id == module_id))
    return result.scalar_one_or_none()


async def get_module_by_slug(db: AsyncSession, slug: str) -> Optional[ModuleRegistryRecord]:
    result = await db.execute(select(ModuleRegistryRecord).where(ModuleRegistryRecord.slug == slug))
    return result.scalar_one_or_none()


async def list_modules(
    db: AsyncSession,
    skip: int = 0,
    limit: int = 100,
    status: Optional[str] = None,
    category: Optional[str] = None,
) -> Sequence[ModuleRegistryRecord]:
    query = select(ModuleRegistryRecord)
    if status:
        query = query.where(ModuleRegistryRecord.status == status)
    if category:
        query = query.where(ModuleRegistryRecord.category == category)
    query = query.offset(skip).limit(limit).order_by(ModuleRegistryRecord.id)
    result = await db.execute(query)
    return result.scalars().all()


async def update_module(db: AsyncSession, module_id: int, data: ModuleRegistryUpdate) -> Optional[ModuleRegistryRecord]:
    record = await get_module(db, module_id)
    if not record:
        return None
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(record, key, value)
    await db.commit()
    await db.refresh(record)
    return record


async def delete_module(db: AsyncSession, module_id: int) -> bool:
    result = await db.execute(delete(ModuleRegistryRecord).where(ModuleRegistryRecord.id == module_id))
    await db.commit()
    return result.rowcount > 0


async def count_modules(db: AsyncSession, status: Optional[str] = None) -> int:
    query = select(func.count(ModuleRegistryRecord.id))
    if status:
        query = query.where(ModuleRegistryRecord.status == status)
    result = await db.execute(query)
    return result.scalar_one()


# ── Module Settings CRUD ────────────────────────────────────────────────────
async def get_module_settings(db: AsyncSession, module_id: int, org_id: int) -> Optional[ModuleSettingsRecord]:
    result = await db.execute(
        select(ModuleSettingsRecord).where(
            ModuleSettingsRecord.module_id == module_id,
            ModuleSettingsRecord.org_id == org_id,
        )
    )
    return result.scalar_one_or_none()


async def upsert_module_settings(
    db: AsyncSession, module_id: int, org_id: int, data: ModuleSettingsUpdate, user_id: Optional[int] = None
) -> ModuleSettingsRecord:
    existing = await get_module_settings(db, module_id, org_id)
    if existing:
        existing.settings_json = data.settings_json
        existing.updated_by = user_id
        await db.commit()
        await db.refresh(existing)
        return existing
    else:
        record = ModuleSettingsRecord(
            module_id=module_id,
            org_id=org_id,
            settings_json=data.settings_json,
            updated_by=user_id,
        )
        db.add(record)
        await db.commit()
        await db.refresh(record)
        return record


# ── Module Activity CRUD ────────────────────────────────────────────────────
async def create_activity(db: AsyncSession, data: ModuleActivityCreate, user_id: Optional[int] = None, org_id: Optional[int] = None) -> ModuleActivityRecord:
    record = ModuleActivityRecord(
        **data.model_dump(),
        user_id=user_id,
        org_id=org_id,
    )
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return record


async def list_activities(
    db: AsyncSession,
    module_id: int,
    org_id: int,
    skip: int = 0,
    limit: int = 50,
    action: Optional[str] = None,
) -> Sequence[ModuleActivityRecord]:
    query = select(ModuleActivityRecord).where(
        ModuleActivityRecord.module_id == module_id, ModuleActivityRecord.org_id == org_id
    )
    if action:
        query = query.where(ModuleActivityRecord.action == action)
    query = query.offset(skip).limit(limit).order_by(ModuleActivityRecord.created_at.desc())
    result = await db.execute(query)
    return result.scalars().all()


async def count_activities(db: AsyncSession, module_id: int) -> int:
    result = await db.execute(
        select(func.count(ModuleActivityRecord.id)).where(ModuleActivityRecord.module_id == module_id)
    )
    return result.scalar_one()


# ── Module Notification CRUD ────────────────────────────────────────────────
async def create_notification(db: AsyncSession, data: ModuleNotificationCreate, org_id: int) -> ModuleNotificationRecord:
    record = ModuleNotificationRecord(**data.model_dump(), org_id=org_id)
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return record


async def list_notifications(
    db: AsyncSession,
    user_id: int,
    module_id: Optional[int] = None,
    unread_only: bool = False,
    skip: int = 0,
    limit: int = 50,
) -> Sequence[ModuleNotificationRecord]:
    query = select(ModuleNotificationRecord).where(ModuleNotificationRecord.user_id == user_id)
    if module_id:
        query = query.where(ModuleNotificationRecord.module_id == module_id)
    if unread_only:
        query = query.where(ModuleNotificationRecord.is_read == False)
    query = query.offset(skip).limit(limit).order_by(ModuleNotificationRecord.created_at.desc())
    result = await db.execute(query)
    return result.scalars().all()


async def mark_notification_read(db: AsyncSession, notification_id: int, user_id: int) -> Optional[ModuleNotificationRecord]:
    result = await db.execute(
        select(ModuleNotificationRecord).where(
            ModuleNotificationRecord.id == notification_id, ModuleNotificationRecord.user_id == user_id
        )
    )
    record = result.scalar_one_or_none()
    if record:
        record.is_read = True
        record.read_at = func.now()
        await db.commit()
        await db.refresh(record)
    return record


async def mark_all_notifications_read(db: AsyncSession, user_id: int, module_id: Optional[int] = None) -> int:
    stmt = (
        update(ModuleNotificationRecord)
        .where(ModuleNotificationRecord.user_id == user_id, ModuleNotificationRecord.is_read == False)
    )
    if module_id:
        stmt = stmt.where(ModuleNotificationRecord.module_id == module_id)
    stmt = stmt.values(is_read=True, read_at=func.now())
    result = await db.execute(stmt)
    await db.commit()
    return result.rowcount


async def count_unread_notifications(db: AsyncSession, user_id: int, module_id: Optional[int] = None) -> int:
    query = select(func.count(ModuleNotificationRecord.id)).where(
        ModuleNotificationRecord.user_id == user_id,
        ModuleNotificationRecord.is_read == False,
    )
    if module_id:
        query = query.where(ModuleNotificationRecord.module_id == module_id)
    result = await db.execute(query)
    return result.scalar_one()


# ── Module File CRUD ────────────────────────────────────────────────────────
async def create_file(db: AsyncSession, data: ModuleFileCreate, org_id: int, uploaded_by: Optional[int] = None) -> ModuleFileRecord:
    record = ModuleFileRecord(**data.model_dump(), org_id=org_id, uploaded_by=uploaded_by)
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return record


async def list_files(
    db: AsyncSession,
    module_id: int,
    org_id: int,
    folder_id: Optional[int] = None,
    skip: int = 0,
    limit: int = 100,
) -> Sequence[ModuleFileRecord]:
    query = select(ModuleFileRecord).where(
        ModuleFileRecord.module_id == module_id, ModuleFileRecord.org_id == org_id
    )
    if folder_id:
        query = query.where(ModuleFileRecord.folder_id == folder_id)
    query = query.offset(skip).limit(limit).order_by(ModuleFileRecord.created_at.desc())
    result = await db.execute(query)
    return result.scalars().all()


async def get_file(db: AsyncSession, file_id: int) -> Optional[ModuleFileRecord]:
    result = await db.execute(select(ModuleFileRecord).where(ModuleFileRecord.id == file_id))
    return result.scalar_one_or_none()


async def folder_in_org(db: AsyncSession, folder_id: int, org_id: int) -> bool:
    result = await db.execute(
        select(ModuleFileFolderRecord.id).where(
            ModuleFileFolderRecord.id == folder_id, ModuleFileFolderRecord.org_id == org_id
        )
    )
    return result.scalars().first() is not None


async def delete_file(db: AsyncSession, file_id: int, org_id: int) -> bool:
    result = await db.execute(delete(ModuleFileRecord).where(
        ModuleFileRecord.id == file_id, ModuleFileRecord.org_id == org_id
    ))
    await db.commit()
    return result.rowcount > 0


# ── Module File Folder CRUD ─────────────────────────────────────────────────
async def create_folder(db: AsyncSession, data: ModuleFileFolderCreate, org_id: int) -> ModuleFileFolderRecord:
    record = ModuleFileFolderRecord(**data.model_dump(), org_id=org_id)
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return record


async def list_folders(db: AsyncSession, module_id: int, org_id: int, parent_id: Optional[int] = None) -> Sequence[ModuleFileFolderRecord]:
    query = select(ModuleFileFolderRecord).where(
        ModuleFileFolderRecord.module_id == module_id, ModuleFileFolderRecord.org_id == org_id
    )
    if parent_id:
        query = query.where(ModuleFileFolderRecord.parent_id == parent_id)
    query = query.order_by(ModuleFileFolderRecord.name)
    result = await db.execute(query)
    return result.scalars().all()


async def delete_folder(db: AsyncSession, folder_id: int, org_id: int) -> bool:
    result = await db.execute(delete(ModuleFileFolderRecord).where(
        ModuleFileFolderRecord.id == folder_id, ModuleFileFolderRecord.org_id == org_id
    ))
    await db.commit()
    return result.rowcount > 0
