"""Phase 5 – Enhanced User ORM model.

Extends the original simple User with enterprise identity fields:
profile, phone, MFA, verification, preferences, and relationships
to all identity sub-models.
"""

from sqlalchemy import Boolean, Column, DateTime, Integer, String, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


class User(Base):
    """SQLAlchemy ORM model representing a platform user."""

    __tablename__ = "user"

    # ── Core ────────────────────────────────────────────────────────────────
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=True)  # an account has an email, a phone, or both
    phone = Column(String(50), nullable=True, unique=True, index=True)  # always +<country><number>
    username = Column(String(100), nullable=True, unique=True, index=True)
    hashed_password = Column(String(255), nullable=False)
    has_password = Column(Boolean, nullable=False, default=True, server_default="true")  # false: signs in with Google etc.
    name = Column(String(255), nullable=True)

    # ── Profile ─────────────────────────────────────────────────────────────
    avatar_url = Column(String(500), nullable=True)
    job_title = Column(String(255), nullable=True)
    department = Column(String(255), nullable=True)
    bio = Column(Text, nullable=True)
    birth_year = Column(Integer, nullable=True)

    # ── Status & Flags ──────────────────────────────────────────────────────
    is_active = Column(Boolean, default=True)
    is_superuser = Column(Boolean, default=False)
    account_type = Column(String(50), default="personal")  # personal, organization, company, agency
    status = Column(String(50), default="active")  # active, suspended, deactivated, pending

    # ── Verification ────────────────────────────────────────────────────────
    email_verified = Column(Boolean, default=False)
    phone_verified = Column(Boolean, default=False)
    verification_token = Column(String(255), nullable=True)
    verification_token_expires = Column(DateTime(timezone=True), nullable=True)

    # ── MFA ─────────────────────────────────────────────────────────────────
    mfa_enabled = Column(Boolean, default=False)
    mfa_type = Column(String(50), nullable=True)  # totp, sms, email
    mfa_secret = Column(String(255), nullable=True)  # encrypted
    mfa_last_step = Column(Integer, nullable=True)  # time step of the last code used, so none works twice

    # ── Password ────────────────────────────────────────────────────────────
    password_changed_at = Column(DateTime(timezone=True), server_default=func.now())
    password_expires_at = Column(DateTime(timezone=True), nullable=True)
    failed_login_attempts = Column(Integer, default=0)
    locked_until = Column(DateTime(timezone=True), nullable=True)

    # ── Locale ──────────────────────────────────────────────────────────────
    language = Column(String(10), default="en")
    timezone = Column(String(50), default="UTC")

    # ── Session ─────────────────────────────────────────────────────────────
    last_login = Column(DateTime(timezone=True), nullable=True)
    last_login_ip = Column(String(45), nullable=True)

    # ── Timestamps ──────────────────────────────────────────────────────────
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # ── Relationships ───────────────────────────────────────────────────────
    social_accounts = relationship("SocialAccount", back_populates="user", cascade="all, delete-orphan")
    mfa_setups = relationship("MFASetup", back_populates="user", cascade="all, delete-orphan")
    refresh_tokens = relationship("RefreshTokenRecord", back_populates="user", cascade="all, delete-orphan")
    sessions = relationship("UserSession", back_populates="user", cascade="all, delete-orphan")
    preferences = relationship("UserPreference", back_populates="user", uselist=False, cascade="all, delete-orphan")
    user_roles = relationship("UserRole", back_populates="user", cascade="all, delete-orphan", foreign_keys="UserRole.user_id")
