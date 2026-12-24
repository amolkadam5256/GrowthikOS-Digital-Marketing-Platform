"""Enterprise Module Framework – Pydantic Schemas.

Request/response schemas for the module framework API.
"""

from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel, Field

from app.modules.identity.schemas import Link


# ── Module Registry ─────────────────────────────────────────────────────────
class ModuleRegistryBase(BaseModel):
    slug: str
    name: str
    short_name: Optional[str] = None
    description: Optional[str] = None
    version: str = "1.0.0"
    category: str
    status: str = "active"
    health: str = "unknown"
    required_plan: str = "free"
    owner: Optional[str] = None
    icon: Optional[str] = None
    route: Optional[str] = None
    api_base_url: Optional[str] = None
    metadata_json: Optional[dict[str, Any]] = None
    is_beta: bool = False
    is_experimental: bool = False


class ModuleRegistryCreate(ModuleRegistryBase):
    pass


class ModuleRegistryUpdate(BaseModel):
    name: Optional[str] = None
    short_name: Optional[str] = None
    description: Optional[str] = None
    version: Optional[str] = None
    status: Optional[str] = None
    health: Optional[str] = None
    required_plan: Optional[str] = None
    owner: Optional[str] = None
    icon: Optional[str] = None
    route: Optional[str] = None
    api_base_url: Optional[str] = None
    metadata_json: Optional[dict[str, Any]] = None
    is_beta: Optional[bool] = None
    is_experimental: Optional[bool] = None


class ModuleRegistryResponse(ModuleRegistryBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


# ── Module Settings ─────────────────────────────────────────────────────────
class ModuleSettingsBase(BaseModel):
    settings_json: dict[str, Any] = Field(default_factory=dict)


class ModuleSettingsCreate(ModuleSettingsBase):
    module_id: int
    org_id: int


class ModuleSettingsUpdate(BaseModel):
    settings_json: dict[str, Any]


class ModuleSettingsResponse(ModuleSettingsBase):
    id: int
    module_id: int
    org_id: int
    updated_by: Optional[int] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


# ── Module Activity ─────────────────────────────────────────────────────────
class ModuleActivityBase(BaseModel):
    action: str
    resource_type: str
    resource_id: Optional[str] = None
    resource_label: Optional[str] = None
    description: Optional[str] = None
    metadata_json: Optional[dict[str, Any]] = None


class ModuleActivityCreate(ModuleActivityBase):
    module_id: int


class ModuleActivityResponse(ModuleActivityBase):
    id: int
    module_id: int
    org_id: Optional[int] = None
    user_id: Optional[int] = None
    ip_address: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Module Notification ─────────────────────────────────────────────────────
class ModuleNotificationBase(BaseModel):
    type: str = "info"
    priority: str = "normal"
    title: str
    message: Optional[str] = None
    action_url: Link = None
    action_label: Optional[str] = None


class ModuleNotificationCreate(ModuleNotificationBase):
    module_id: int
    user_id: int


class ModuleNotificationResponse(ModuleNotificationBase):
    id: int
    module_id: int
    user_id: int
    is_read: bool
    read_at: Optional[datetime] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class ModuleNotificationMarkRead(BaseModel):
    is_read: bool = True


# ── Module File ─────────────────────────────────────────────────────────────
class ModuleFileBase(BaseModel):
    file_name: str
    file_size: int
    mime_type: str
    storage_path: str
    preview_url: Optional[str] = None
    download_url: Optional[str] = None
    folder_id: Optional[int] = None


class ModuleFileCreate(ModuleFileBase):
    module_id: int


class ModuleFileResponse(ModuleFileBase):
    id: int
    module_id: int
    version: int
    uploaded_by: Optional[int] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


# ── Module File Folder ──────────────────────────────────────────────────────
class ModuleFileFolderBase(BaseModel):
    name: str
    parent_id: Optional[int] = None


class ModuleFileFolderCreate(ModuleFileFolderBase):
    module_id: int


class ModuleFileFolderResponse(ModuleFileFolderBase):
    id: int
    module_id: int
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Pagination ──────────────────────────────────────────────────────────────
class PaginatedResponse(BaseModel):
    items: list[Any]
    total: int
    page: int
    page_size: int
    total_pages: int


# ── Import / Export ─────────────────────────────────────────────────────────
class ImportResult(BaseModel):
    total: int
    success: int
    failed: int
    errors: list[dict[str, Any]]


class ExportRequest(BaseModel):
    format: str  # csv, xlsx, pdf, json
    columns: Optional[list[str]] = None
    filters: Optional[dict[str, Any]] = None
    include_headers: bool = True


# ── Module Stats ────────────────────────────────────────────────────────────
class ModuleStatsResponse(BaseModel):
    total_modules: int
    active: int
    locked: int
    disabled: int
    coming_soon: int
    error: int


class ModuleHealthResponse(BaseModel):
    slug: str
    status: str
    health: str
    version: str
    uptime_percent: Optional[float] = None
    last_check: Optional[datetime] = None
