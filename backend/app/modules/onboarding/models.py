"""Phase 6 – Customer Onboarding ORM models.

Tracks onboarding progress, setup checklist items, dashboard layouts,
pinned/favourite modules, guided-tour state, and workspace templates.
"""

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    Integer,
    String,
    Text,
    JSON,
    ForeignKey,
)
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.database import Base


class OnboardingProgress(Base):
    """Tracks a user's overall onboarding journey."""

    __tablename__ = "onboarding_progress"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="CASCADE"), nullable=False, unique=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=True)

    # Wizard step tracking (0 = not started, 1-8 = step index)
    current_step = Column(Integer, default=0)
    is_completed = Column(Boolean, default=False)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    skipped = Column(Boolean, default=False)

    # Per-step completion flags stored as JSON: {"welcome": true, "org_setup": true, ...}
    step_flags = Column(JSON, nullable=True)

    # Progress percentage (0-100)
    progress_pct = Column(Float, default=0.0)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    user = relationship("User", foreign_keys=[user_id])


class SetupChecklist(Base):
    """Individual checklist items for onboarding completion."""

    __tablename__ = "setup_checklist"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="CASCADE"), nullable=False)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=True)

    key = Column(String(100), nullable=False)  # e.g. "complete_profile", "invite_team"
    label = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    is_done = Column(Boolean, default=False)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    sort_order = Column(Integer, default=0)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class DashboardLayout(Base):
    """Saved dashboard layout configuration per user."""

    __tablename__ = "dashboard_layouts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(255), default="Default")
    is_active = Column(Boolean, default=True)
    widgets = Column(JSON, nullable=True)  # [{id, x, y, w, h}, ...]
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class PinnedModule(Base):
    """Modules pinned by the user for quick access."""

    __tablename__ = "pinned_modules"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="CASCADE"), nullable=False)
    module_slug = Column(String(100), nullable=False)
    sort_order = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class FavouriteModule(Base):
    """User's favourite modules."""

    __tablename__ = "favourite_modules"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="CASCADE"), nullable=False)
    module_slug = Column(String(100), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class RecentModule(Base):
    """Tracks recently accessed modules per user."""

    __tablename__ = "recent_modules"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="CASCADE"), nullable=False)
    module_slug = Column(String(100), nullable=False)
    accessed_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class GuidedTour(Base):
    """Tracks guided-tour completion state per user."""

    __tablename__ = "guided_tours"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="CASCADE"), nullable=False)
    tour_key = Column(String(100), nullable=False)  # e.g. "dashboard_overview"
    is_completed = Column(Boolean, default=False)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    current_step = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class WorkspaceTemplate(Base):
    """Pre-defined workspace templates for onboarding."""

    __tablename__ = "workspace_templates"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    slug = Column(String(255), unique=True, nullable=False)
    description = Column(Text, nullable=True)
    default_widgets = Column(JSON, nullable=True)
    default_modules = Column(JSON, nullable=True)  # list of module slugs
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class TeamInvitation(Base):
    """Pending team invitations sent during onboarding."""

    __tablename__ = "team_invitations"

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    invited_by = Column(Integer, ForeignKey("user.id", ondelete="SET NULL"), nullable=True)
    email = Column(String(255), nullable=False)
    role = Column(String(100), default="member")
    status = Column(String(50), default="pending")  # pending, accepted, cancelled, expired
    token = Column(String(255), nullable=True, unique=True)
    sent_at = Column(DateTime(timezone=True), server_default=func.now())
    accepted_at = Column(DateTime(timezone=True), nullable=True)
    cancelled_at = Column(DateTime(timezone=True), nullable=True)

    inviter = relationship("User", foreign_keys=[invited_by])
