"""Phase 5 – Enhanced Organization ORM models.

Extends the original Organization with enterprise fields:
branding, domain, locale, timezone, billing profile.
Also defines Workspace as a sub-concept.
"""

from sqlalchemy import Boolean, Column, Integer, String, Text, JSON, ForeignKey, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base
from app.modules.projects.models import Project


class Organization(Base):
    """SQLAlchemy model representing an organization/workspace."""

    __tablename__ = "organizations"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    slug = Column(String(255), nullable=True, unique=True, index=True)
    plan = Column(String(50), nullable=False, default="starter")
    status = Column(String(50), nullable=False, default="active")  # active, suspended, archived, deleted

    # ── Branding ────────────────────────────────────────────────────────────
    logo_url = Column(String(500), nullable=True)
    branding = Column(JSON, nullable=True)  # { primary_color, secondary_color, custom_css }

    # ── Domain & Locale ─────────────────────────────────────────────────────
    domain = Column(String(255), nullable=True)
    locale = Column(String(10), default="en")
    timezone = Column(String(50), default="UTC")

    # ── Billing Profile ─────────────────────────────────────────────────────
    billing_email = Column(String(255), nullable=True)
    billing_name = Column(String(255), nullable=True)
    billing_address = Column(Text, nullable=True)
    tax_id = Column(String(100), nullable=True)

    # ── Company facts (profile reminder) ────────────────────────────────────
    industry = Column(String(100), nullable=True)
    website = Column(String(255), nullable=True)
    team_size = Column(String(30), nullable=True)
    account_handlers = Column(Integer, nullable=True)  # people who will use GrowthikOS
    marketing_budget = Column(String(30), nullable=True)  # monthly range
    annual_revenue = Column(String(30), nullable=True)  # range

    # ── Settings ────────────────────────────────────────────────────────────
    settings = Column(JSON, nullable=True)  # arbitrary org-level settings
    max_members = Column(Integer, default=10)
    is_personal = Column(Boolean, default=False)

    # ── Timestamps ──────────────────────────────────────────────────────────
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    members = relationship("OrganizationMember", back_populates="organization", cascade="all, delete-orphan")
    modules = relationship("OrganizationModule", back_populates="organization", cascade="all, delete-orphan")
    projects = relationship("Project", back_populates="organization", cascade="all, delete-orphan")
    workspaces = relationship("Workspace", back_populates="organization", cascade="all, delete-orphan")


class Workspace(Base):
    """A workspace within an organization (sub-division)."""

    __tablename__ = "workspaces"

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(255), nullable=False)
    slug = Column(String(255), nullable=True)
    description = Column(Text, nullable=True)
    logo_url = Column(String(500), nullable=True)
    status = Column(String(50), default="active")  # active, archived, deleted
    is_default = Column(Boolean, default=False)
    template = Column(String(100), nullable=True)  # template used to create
    settings = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    organization = relationship("Organization", back_populates="workspaces")
    members = relationship("WorkspaceMember", back_populates="workspace", cascade="all, delete-orphan")


class WorkspaceMember(Base):
    """Maps users to workspaces with workspace-level permissions."""

    __tablename__ = "workspace_members"

    id = Column(Integer, primary_key=True, index=True)
    workspace_id = Column(Integer, ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="CASCADE"), nullable=False)
    role = Column(String(100), default="member")
    joined_at = Column(DateTime(timezone=True), server_default=func.now())

    workspace = relationship("Workspace", back_populates="members")
    user = relationship("User")


class OrganizationMember(Base):
    """SQLAlchemy model representing mapping of users to organizations."""

    __tablename__ = "organization_members"

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="CASCADE"), nullable=False)
    role = Column(String(100), default="member", nullable=False)  # owner, admin, member
    status = Column(String(50), default="active")  # active, suspended, deactivated
    job_title = Column(String(255), nullable=True)
    department = Column(String(255), nullable=True)
    joined_at = Column(DateTime(timezone=True), server_default=func.now())
    invited_by = Column(Integer, ForeignKey("user.id", ondelete="SET NULL"), nullable=True)

    # Relationships
    organization = relationship("Organization", back_populates="members")
    user = relationship("User", foreign_keys=[user_id])
    inviter = relationship("User", foreign_keys=[invited_by])


class Module(Base):
    """A reusable SaaS module such as WhatsApp or Email."""

    __tablename__ = "modules"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False)
    description = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    organization_modules = relationship("OrganizationModule", back_populates="module", cascade="all, delete-orphan")


class OrganizationModule(Base):
    """Module entitlement and usage status for an organization."""

    __tablename__ = "organization_modules"

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    module_id = Column(Integer, ForeignKey("modules.id", ondelete="CASCADE"), nullable=False)
    is_enabled = Column(Boolean, nullable=False, default=False)
    usage_limit = Column(Integer, nullable=False, default=0)
    usage_current = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    organization = relationship("Organization", back_populates="modules")
    module = relationship("Module", back_populates="organization_modules")
