"""Enterprise Module Framework – Database Models.

Defines the core ORM models for the module framework:
- ModuleRegistry: stores installed module metadata
- ModuleSettings: per-module configuration per organization
- ModuleActivity: audit trail for module actions
- ModuleNotification: per-module notifications
- ModuleFile: file attachments per module
- ModuleFileFolder: folder organization for module files
"""

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    JSON,
    UniqueConstraint,
    Index,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


# ── Module Registry ─────────────────────────────────────────────────────────
class ModuleRegistryRecord(Base):
    """Tracks installed modules, their versions, status, and configuration."""

    __tablename__ = "module_registry"

    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String(100), nullable=False, unique=True)
    name = Column(String(200), nullable=False)
    short_name = Column(String(100), nullable=True)
    description = Column(Text, nullable=True)
    version = Column(String(20), nullable=False, default="1.0.0")
    category = Column(String(50), nullable=False)
    status = Column(String(20), nullable=False, default="active")  # active, locked, disabled, error
    health = Column(String(20), nullable=False, default="unknown")  # healthy, degraded, down, unknown
    required_plan = Column(String(20), nullable=False, default="free")
    owner = Column(String(200), nullable=True)
    icon = Column(String(100), nullable=True)
    route = Column(String(200), nullable=True)
    api_base_url = Column(String(500), nullable=True)
    metadata_json = Column(JSON, nullable=True)
    is_beta = Column(Boolean, default=False)
    is_experimental = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    settings = relationship("ModuleSettingsRecord", back_populates="module", cascade="all, delete-orphan")
    activities = relationship("ModuleActivityRecord", back_populates="module", cascade="all, delete-orphan")
    notifications = relationship("ModuleNotificationRecord", back_populates="module", cascade="all, delete-orphan")
    files = relationship("ModuleFileRecord", back_populates="module", cascade="all, delete-orphan")

    __table_args__ = (
        Index("ix_module_registry_slug", "slug"),
        Index("ix_module_registry_category", "category"),
        Index("ix_module_registry_status", "status"),
    )


# ── Module Settings ─────────────────────────────────────────────────────────
class ModuleSettingsRecord(Base):
    """Per-module, per-organization settings."""

    __tablename__ = "module_settings"

    id = Column(Integer, primary_key=True, index=True)
    module_id = Column(Integer, ForeignKey("module_registry.id", ondelete="CASCADE"), nullable=False)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    settings_json = Column(JSON, nullable=False, default=dict)
    updated_by = Column(Integer, ForeignKey("user.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    module = relationship("ModuleRegistryRecord", back_populates="settings")
    organization = relationship("Organization")
    updater = relationship("User")

    __table_args__ = (
        UniqueConstraint("module_id", "org_id", name="uq_module_settings_module_org"),
    )


# ── Module Activity ─────────────────────────────────────────────────────────
class ModuleActivityRecord(Base):
    """Audit trail for all module-level actions."""

    __tablename__ = "module_activities"

    id = Column(Integer, primary_key=True, index=True)
    module_id = Column(Integer, ForeignKey("module_registry.id", ondelete="CASCADE"), nullable=False)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=True)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="SET NULL"), nullable=True)
    action = Column(String(50), nullable=False)  # create, update, delete, import, export, assign, approve, comment, status_change
    resource_type = Column(String(100), nullable=False)
    resource_id = Column(String(100), nullable=True)
    resource_label = Column(String(500), nullable=True)
    description = Column(Text, nullable=True)
    metadata_json = Column(JSON, nullable=True)
    ip_address = Column(String(45), nullable=True)
    user_agent = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    module = relationship("ModuleRegistryRecord", back_populates="activities")
    organization = relationship("Organization")
    user = relationship("User")

    __table_args__ = (
        Index("ix_module_activity_module", "module_id", "created_at"),
        Index("ix_module_activity_org", "org_id", "created_at"),
        Index("ix_module_activity_user", "user_id", "created_at"),
        Index("ix_module_activity_action", "action"),
    )


# ── Module Notification ─────────────────────────────────────────────────────
class ModuleNotificationRecord(Base):
    """Per-module notifications for users."""

    __tablename__ = "module_notifications"

    id = Column(Integer, primary_key=True, index=True)
    module_id = Column(Integer, ForeignKey("module_registry.id", ondelete="CASCADE"), nullable=False)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=True)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="CASCADE"), nullable=False)
    type = Column(String(20), nullable=False, default="info")  # info, success, warning, error
    priority = Column(String(20), nullable=False, default="normal")  # low, normal, high, urgent
    title = Column(String(500), nullable=False)
    message = Column(Text, nullable=True)
    action_url = Column(String(500), nullable=True)
    action_label = Column(String(100), nullable=True)
    is_read = Column(Boolean, default=False)
    read_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    module = relationship("ModuleRegistryRecord", back_populates="notifications")
    user = relationship("User")

    __table_args__ = (
        Index("ix_module_notification_user_read", "user_id", "is_read"),
        Index("ix_module_notification_module", "module_id", "created_at"),
    )


# ── Module File ─────────────────────────────────────────────────────────────
class ModuleFileRecord(Base):
    """File attachments per module."""

    __tablename__ = "module_files"

    id = Column(Integer, primary_key=True, index=True)
    module_id = Column(Integer, ForeignKey("module_registry.id", ondelete="CASCADE"), nullable=False)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=True)
    folder_id = Column(Integer, ForeignKey("module_file_folders.id", ondelete="SET NULL"), nullable=True)
    file_name = Column(String(500), nullable=False)
    file_size = Column(Integer, nullable=False)
    mime_type = Column(String(200), nullable=False)
    storage_path = Column(String(1000), nullable=False)
    preview_url = Column(String(1000), nullable=True)
    download_url = Column(String(1000), nullable=True)
    version = Column(Integer, default=1)
    uploaded_by = Column(Integer, ForeignKey("user.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    module = relationship("ModuleRegistryRecord", back_populates="files")
    folder = relationship("ModuleFileFolderRecord")
    uploader = relationship("User")

    __table_args__ = (
        Index("ix_module_file_module", "module_id", "created_at"),
        Index("ix_module_file_folder", "folder_id"),
    )


# ── Module File Folder ──────────────────────────────────────────────────────
class ModuleFileFolderRecord(Base):
    """Folder organization for module files."""

    __tablename__ = "module_file_folders"

    id = Column(Integer, primary_key=True, index=True)
    module_id = Column(Integer, ForeignKey("module_registry.id", ondelete="CASCADE"), nullable=False)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=True)
    name = Column(String(200), nullable=False)
    parent_id = Column(Integer, ForeignKey("module_file_folders.id", ondelete="CASCADE"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    __table_args__ = (
        Index("ix_module_folder_module", "module_id"),
    )
