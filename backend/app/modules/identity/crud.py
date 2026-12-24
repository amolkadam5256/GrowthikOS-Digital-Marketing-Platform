"""Phase 5 – CRUD operations for identity & access management."""

from __future__ import annotations

import hashlib
import secrets
from datetime import datetime, timedelta, timezone
from typing import Any

from sqlalchemy import select, update, delete, func, and_
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.utils.helpers import is_past
from app.core.security import hash_password, verify_password
from app.modules.users.models import User
from app.modules.organizations.models import (
    Organization,
    OrganizationMember,
    Workspace,
    WorkspaceMember,
)
from app.modules.identity.models import (
    SocialAccount,
    MFASetup,
    RecoveryCode,
    PasswordHistory,
    RefreshTokenRecord,
    UserSession,
    AuditLog,
    SecurityEvent,
    UserPreference,
    Role,
    Permission,
    RolePermission,
    UserRole,
    Invitation,
)


# ── User CRUD ───────────────────────────────────────────────────────────────
async def get_user_by_email(db: AsyncSession, email: str) -> User | None:
    result = await db.execute(select(User).where(User.email == email))
    return result.scalars().first()


async def get_user_by_id(db: AsyncSession, user_id: int) -> User | None:
    result = await db.execute(select(User).where(User.id == user_id))
    return result.scalars().first()


async def get_user_by_phone(db: AsyncSession, phone: str) -> User | None:
    result = await db.execute(select(User).where(User.phone == phone))
    return result.scalars().first()


async def get_user_by_username(db: AsyncSession, username: str) -> User | None:
    result = await db.execute(select(User).where(User.username == username))
    return result.scalars().first()


async def create_user(
    db: AsyncSession,
    *,
    email: str,
    password: str,
    name: str,
    phone: str | None = None,
    username: str | None = None,
    account_type: str = "personal",
) -> User:
    user = User(
        email=email,
        hashed_password=hash_password(password),
        name=name,
        phone=phone,
        username=username,
        account_type=account_type,
        is_active=True,
    )
    db.add(user)
    await db.flush()
    await db.refresh(user)
    return user


async def update_user_profile(db: AsyncSession, user: User, **kwargs: Any) -> User:
    for key, value in kwargs.items():
        if value is not None and hasattr(user, key):
            setattr(user, key, value)
    await db.flush()
    await db.refresh(user)
    return user


async def update_password(db: AsyncSession, user: User, new_password: str) -> None:
    # Save to password history
    history = PasswordHistory(user_id=user.id, hashed_password=user.hashed_password)
    db.add(history)
    user.hashed_password = hash_password(new_password)
    user.password_changed_at = datetime.now(timezone.utc)
    user.failed_login_attempts = 0
    await db.flush()


async def check_password_history(db: AsyncSession, user_id: int, password: str, limit: int = 5) -> bool:
    """Returns True if password was used recently."""
    result = await db.execute(
        select(PasswordHistory)
        .where(PasswordHistory.user_id == user_id)
        .order_by(PasswordHistory.created_at.desc())
        .limit(limit)
    )
    for entry in result.scalars().all():
        if verify_password(password, entry.hashed_password):
            return True
    return False


async def record_login(db: AsyncSession, user: User, ip_address: str | None = None) -> None:
    user.last_login = datetime.now(timezone.utc)
    user.last_login_ip = ip_address
    user.failed_login_attempts = 0
    await db.flush()


async def increment_failed_login(db: AsyncSession, user: User) -> None:
    user.failed_login_attempts += 1
    if user.failed_login_attempts >= 5:
        user.locked_until = datetime.now(timezone.utc) + timedelta(minutes=15)
    await db.flush()


# ── Social Account CRUD ─────────────────────────────────────────────────────
async def get_social_accounts(db: AsyncSession, user_id: int) -> list[SocialAccount]:
    result = await db.execute(
        select(SocialAccount).where(SocialAccount.user_id == user_id)
    )
    return list(result.scalars().all())


async def link_social_account(
    db: AsyncSession,
    user_id: int,
    provider: str,
    provider_user_id: str,
    email: str | None = None,
    access_token: str | None = None,
    refresh_token: str | None = None,
) -> SocialAccount:
    account = SocialAccount(
        user_id=user_id,
        provider=provider,
        provider_user_id=provider_user_id,
        email=email,
        access_token=access_token,
        refresh_token=refresh_token,
    )
    db.add(account)
    await db.flush()
    await db.refresh(account)
    return account


async def unlink_social_account(db: AsyncSession, user_id: int, provider: str) -> None:
    await db.execute(
        delete(SocialAccount).where(
            SocialAccount.user_id == user_id,
            SocialAccount.provider == provider,
        )
    )
    await db.flush()


async def get_social_account_by_provider(
    db: AsyncSession, provider: str, provider_user_id: str
) -> SocialAccount | None:
    result = await db.execute(
        select(SocialAccount).where(
            SocialAccount.provider == provider,
            SocialAccount.provider_user_id == provider_user_id,
        )
    )
    return result.scalars().first()


# ── MFA CRUD ────────────────────────────────────────────────────────────────
async def get_mfa_setup(db: AsyncSession, user_id: int) -> MFASetup | None:
    result = await db.execute(
        select(MFASetup).where(MFASetup.user_id == user_id, MFASetup.is_enabled.is_(True))
    )
    return result.scalars().first()


async def create_mfa_setup(db: AsyncSession, user_id: int, method: str, secret: str) -> MFASetup:
    setup = MFASetup(user_id=user_id, method=method, secret=secret)
    db.add(setup)
    await db.flush()
    await db.refresh(setup)
    return setup


async def verify_mfa_setup(db: AsyncSession, setup_id: int) -> MFASetup | None:
    result = await db.execute(select(MFASetup).where(MFASetup.id == setup_id))
    setup = result.scalars().first()
    if setup:
        setup.is_verified = True
        setup.is_enabled = True
        await db.flush()
    return setup


async def disable_mfa(db: AsyncSession, user_id: int) -> None:
    await db.execute(
        update(MFASetup).where(MFASetup.user_id == user_id).values(is_enabled=False)
    )
    await db.flush()


async def generate_recovery_codes(db: AsyncSession, user_id: int, count: int = 10) -> list[str]:
    codes = [secrets.token_hex(4) for _ in range(count)]
    for code in codes:
        db.add(RecoveryCode(user_id=user_id, code_hash=hashlib.sha256(code.encode()).hexdigest()))
    await db.flush()
    return codes


async def get_recovery_codes_remaining(db: AsyncSession, user_id: int) -> int:
    result = await db.execute(
        select(func.count()).select_from(RecoveryCode).where(
            RecoveryCode.user_id == user_id,
            RecoveryCode.is_used.is_(False),
        )
    )
    return result.scalar() or 0


# ── Refresh Token CRUD ──────────────────────────────────────────────────────
async def store_refresh_token(
    db: AsyncSession,
    user_id: int,
    token_hash: str,
    expires_at: datetime,
    device_info: str | None = None,
    ip_address: str | None = None,
) -> RefreshTokenRecord:
    record = RefreshTokenRecord(
        user_id=user_id,
        token_hash=token_hash,
        expires_at=expires_at,
        device_info=device_info,
        ip_address=ip_address,
    )
    db.add(record)
    await db.flush()
    return record


async def get_active_refresh_token(db: AsyncSession, token_hash: str) -> RefreshTokenRecord | None:
    """Return the stored token only if it was issued by us, not revoked and not expired."""
    result = await db.execute(
        select(RefreshTokenRecord).where(
            RefreshTokenRecord.token_hash == token_hash,
            RefreshTokenRecord.is_revoked.is_(False),
        )
    )
    record = result.scalars().first()
    return None if record is None or is_past(record.expires_at) else record


async def revoke_refresh_token(db: AsyncSession, token_hash: str) -> None:
    await db.execute(
        update(RefreshTokenRecord)
        .where(RefreshTokenRecord.token_hash == token_hash)
        .values(is_revoked=True, revoked_at=datetime.now(timezone.utc))
    )
    await db.flush()


async def revoke_all_user_tokens(db: AsyncSession, user_id: int) -> None:
    await db.execute(
        update(RefreshTokenRecord)
        .where(RefreshTokenRecord.user_id == user_id, RefreshTokenRecord.is_revoked.is_(False))
        .values(is_revoked=True, revoked_at=datetime.now(timezone.utc))
    )
    await db.flush()


# ── Session CRUD ────────────────────────────────────────────────────────────
async def create_session(
    db: AsyncSession,
    user_id: int,
    session_token: str,
    expires_at: datetime,
    device_type: str | None = None,
    browser: str | None = None,
    os_name: str | None = None,
    ip_address: str | None = None,
    user_agent: str | None = None,
) -> UserSession:
    session = UserSession(
        user_id=user_id,
        session_token=session_token,
        expires_at=expires_at,
        device_type=device_type,
        browser=browser,
        os=os_name,
        ip_address=ip_address,
        user_agent=user_agent,
    )
    db.add(session)
    await db.flush()
    await db.refresh(session)
    return session


async def get_user_sessions(db: AsyncSession, user_id: int) -> list[UserSession]:
    result = await db.execute(
        select(UserSession)
        .where(UserSession.user_id == user_id)
        .order_by(UserSession.last_activity_at.desc())
    )
    return list(result.scalars().all())


async def revoke_session(db: AsyncSession, session_id: int, user_id: int) -> None:
    await db.execute(
        update(UserSession)
        .where(UserSession.id == session_id, UserSession.user_id == user_id)
        .values(is_active=False)
    )
    await db.flush()


async def revoke_all_other_sessions(db: AsyncSession, user_id: int, current_session_id: int) -> None:
    await db.execute(
        update(UserSession)
        .where(
            UserSession.user_id == user_id,
            UserSession.id != current_session_id,
        )
        .values(is_active=False)
    )
    await db.flush()


# ── Audit Log CRUD ──────────────────────────────────────────────────────────
async def create_audit_log(
    db: AsyncSession,
    *,
    user_id: int | None = None,
    org_id: int | None = None,
    action: str,
    resource_type: str | None = None,
    resource_id: int | None = None,
    description: str | None = None,
    metadata: dict | None = None,
    ip_address: str | None = None,
    user_agent: str | None = None,
) -> AuditLog:
    log = AuditLog(
        user_id=user_id,
        org_id=org_id,
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
        description=description,
        metadata_json=metadata,
        ip_address=ip_address,
        user_agent=user_agent,
    )
    db.add(log)
    await db.flush()
    return log


async def get_audit_logs(
    db: AsyncSession,
    *,
    user_id: int | None = None,
    org_id: int | None = None,
    action: str | None = None,
    limit: int = 50,
    offset: int = 0,
) -> list[AuditLog]:
    query = select(AuditLog)
    if user_id:
        query = query.where(AuditLog.user_id == user_id)
    if org_id:
        query = query.where(AuditLog.org_id == org_id)
    if action:
        query = query.where(AuditLog.action == action)
    query = query.order_by(AuditLog.created_at.desc()).offset(offset).limit(limit)
    result = await db.execute(query)
    return list(result.scalars().all())


# ── Security Event CRUD ─────────────────────────────────────────────────────
async def create_security_event(
    db: AsyncSession,
    *,
    user_id: int | None = None,
    event_type: str,
    severity: str = "info",
    description: str | None = None,
    ip_address: str | None = None,
    user_agent: str | None = None,
    metadata: dict | None = None,
) -> SecurityEvent:
    event = SecurityEvent(
        user_id=user_id,
        event_type=event_type,
        severity=severity,
        description=description,
        ip_address=ip_address,
        user_agent=user_agent,
        metadata_json=metadata,
    )
    db.add(event)
    await db.flush()
    return event


async def get_security_events(
    db: AsyncSession,
    user_id: int,
    limit: int = 50,
) -> list[SecurityEvent]:
    result = await db.execute(
        select(SecurityEvent)
        .where(SecurityEvent.user_id == user_id)
        .order_by(SecurityEvent.created_at.desc())
        .limit(limit)
    )
    return list(result.scalars().all())


async def resolve_security_event(db: AsyncSession, event_id: int, user_id: int) -> bool:
    result = await db.execute(
        update(SecurityEvent)
        .where(SecurityEvent.id == event_id, SecurityEvent.user_id == user_id)
        .values(resolved=True, resolved_at=datetime.now(timezone.utc))
    )
    await db.flush()
    return result.rowcount > 0


# ── Preferences CRUD ────────────────────────────────────────────────────────
async def get_preferences(db: AsyncSession, user_id: int) -> UserPreference | None:
    result = await db.execute(
        select(UserPreference).where(UserPreference.user_id == user_id)
    )
    return result.scalars().first()


async def upsert_preferences(db: AsyncSession, user_id: int, **kwargs: Any) -> UserPreference:
    pref = await get_preferences(db, user_id)
    if pref is None:
        # Two requests can arrive together, so keep whichever row came first.
        await db.execute(
            insert(UserPreference).values(user_id=user_id).on_conflict_do_nothing(index_elements=["user_id"])
        )
        pref = await get_preferences(db, user_id)
    for key, value in kwargs.items():
        if value is not None and hasattr(pref, key):
            setattr(pref, key, value)
    await db.flush()
    await db.refresh(pref)
    return pref


# ── Role & Permission CRUD ──────────────────────────────────────────────────
async def list_roles(db: AsyncSession, org_id: int | None = None) -> list[Role]:
    query = select(Role).options(selectinload(Role.permissions).selectinload(RolePermission.permission))
    if org_id:
        query = query.where((Role.org_id == org_id) | (Role.org_id.is_(None)))
    query = query.order_by(Role.name)
    result = await db.execute(query)
    return list(result.scalars().unique().all())


async def get_role_by_id(db: AsyncSession, role_id: int) -> Role | None:
    result = await db.execute(
        select(Role)
        .options(selectinload(Role.permissions).selectinload(RolePermission.permission))
        .where(Role.id == role_id)
    )
    return result.scalars().first()


async def create_role(
    db: AsyncSession,
    *,
    name: str,
    slug: str,
    description: str | None = None,
    org_id: int | None = None,
    permission_ids: list[int] | None = None,
) -> Role:
    role = Role(name=name, slug=slug, description=description, org_id=org_id)
    db.add(role)
    await db.flush()

    if permission_ids:
        for pid in permission_ids:
            db.add(RolePermission(role_id=role.id, permission_id=pid))
        await db.flush()

    await db.refresh(role)
    return role


async def update_role(db: AsyncSession, role: Role, **kwargs: Any) -> Role:
    permission_ids = kwargs.pop("permission_ids", None)
    for key, value in kwargs.items():
        if value is not None and hasattr(role, key):
            setattr(role, key, value)

    if permission_ids is not None:
        await db.execute(delete(RolePermission).where(RolePermission.role_id == role.id))
        for pid in permission_ids:
            db.add(RolePermission(role_id=role.id, permission_id=pid))

    await db.flush()
    await db.refresh(role)
    return role


async def delete_role(db: AsyncSession, role_id: int) -> None:
    role = await get_role_by_id(db, role_id)
    if role and not role.is_system:
        await db.delete(role)
        await db.flush()


async def list_permissions(db: AsyncSession) -> list[Permission]:
    result = await db.execute(select(Permission).order_by(Permission.resource, Permission.action))
    return list(result.scalars().all())


async def assign_role_to_user(
    db: AsyncSession,
    user_id: int,
    role_id: int,
    org_id: int | None = None,
    granted_by: int | None = None,
) -> UserRole:
    user_role = UserRole(
        user_id=user_id,
        role_id=role_id,
        org_id=org_id,
        granted_by=granted_by,
    )
    db.add(user_role)
    await db.flush()
    await db.refresh(user_role)
    return user_role


async def remove_role_from_user(db: AsyncSession, user_role_id: int) -> None:
    result = await db.execute(select(UserRole).where(UserRole.id == user_role_id))
    ur = result.scalars().first()
    if ur:
        await db.delete(ur)
        await db.flush()


async def get_user_roles(db: AsyncSession, user_id: int, org_id: int | None = None) -> list[UserRole]:
    query = select(UserRole).options(selectinload(UserRole.role)).where(UserRole.user_id == user_id)
    if org_id:
        query = query.where((UserRole.org_id == org_id) | (UserRole.org_id.is_(None)))
    result = await db.execute(query)
    return list(result.scalars().unique().all())


# ── Invitation CRUD ─────────────────────────────────────────────────────────
async def create_invitation(
    db: AsyncSession,
    *,
    org_id: int,
    email: str,
    role: str = "member",
    invited_by: int | None = None,
    message: str | None = None,
) -> Invitation:
    token = secrets.token_urlsafe(32)
    invitation = Invitation(
        org_id=org_id,
        email=email,
        role=role,
        invited_by=invited_by,
        token=token,
        message=message,
        expires_at=datetime.now(timezone.utc) + timedelta(days=7),
    )
    db.add(invitation)
    await db.flush()
    await db.refresh(invitation)
    return invitation


async def count_recent_invitations(db: AsyncSession, org_id: int) -> int:
    """Invitations this organization created in the last 24 hours."""
    since = datetime.now(timezone.utc) - timedelta(days=1)
    result = await db.execute(
        select(func.count()).select_from(Invitation).where(Invitation.org_id == org_id, Invitation.created_at > since)
    )
    return result.scalar_one()


async def get_invitation_by_token(db: AsyncSession, token: str) -> Invitation | None:
    result = await db.execute(
        select(Invitation).where(Invitation.token == token)
    )
    return result.scalars().first()


async def accept_invitation(db: AsyncSession, token: str, user_id: int) -> Invitation | None:
    invitation = await get_invitation_by_token(db, token)
    if not invitation or invitation.status != "pending":
        return None
    if is_past(invitation.expires_at):
        invitation.status = "expired"
        await db.flush()
        return None
    invitee = await db.get(User, user_id)
    if invitee is None or invitee.email.lower() != invitation.email.lower():
        return None
    already = await db.execute(
        select(OrganizationMember.id).where(
            OrganizationMember.org_id == invitation.org_id,
            OrganizationMember.user_id == user_id,
        )
    )
    if already.scalars().first() is not None:
        invitation.status = "accepted"
        await db.flush()
        return invitation

    # Add user as org member
    member = OrganizationMember(
        org_id=invitation.org_id,
        user_id=user_id,
        role=invitation.role,
        invited_by=invitation.invited_by,
    )
    db.add(member)
    invitation.status = "accepted"
    invitation.accepted_at = datetime.now(timezone.utc)
    await db.flush()
    return invitation


async def get_org_invitations(db: AsyncSession, org_id: int) -> list[Invitation]:
    result = await db.execute(
        select(Invitation)
        .where(Invitation.org_id == org_id)
        .order_by(Invitation.created_at.desc())
    )
    return list(result.scalars().all())


async def get_user_invitations(db: AsyncSession, email: str) -> list[Invitation]:
    result = await db.execute(
        select(Invitation)
        .where(Invitation.email == email, Invitation.status == "pending")
        .order_by(Invitation.created_at.desc())
    )
    return list(result.scalars().all())


# ── Organization CRUD (extended) ────────────────────────────────────────────
async def get_user_organizations(db: AsyncSession, user_id: int) -> list[Organization]:
    result = await db.execute(
        select(Organization)
        .join(OrganizationMember)
        .where(OrganizationMember.user_id == user_id)
    )
    return list(result.scalars().all())


async def get_organization_by_id(db: AsyncSession, org_id: int) -> Organization | None:
    result = await db.execute(select(Organization).where(Organization.id == org_id))
    return result.scalars().first()


async def create_organization(db: AsyncSession, *, name: str, creator_id: int, **kwargs: Any) -> Organization:
    org = Organization(name=name, **{k: v for k, v in kwargs.items() if v is not None})
    db.add(org)
    await db.flush()
    member = OrganizationMember(org_id=org.id, user_id=creator_id, role="owner")
    db.add(member)
    await db.flush()
    await db.refresh(org)
    return org


async def update_organization(db: AsyncSession, org: Organization, **kwargs: Any) -> Organization:
    for key, value in kwargs.items():
        if value is not None and hasattr(org, key):
            setattr(org, key, value)
    await db.flush()
    await db.refresh(org)
    return org


async def get_org_members(db: AsyncSession, org_id: int) -> list[OrganizationMember]:
    result = await db.execute(
        select(OrganizationMember)
        .options(selectinload(OrganizationMember.user))
        .where(OrganizationMember.org_id == org_id)
        .order_by(OrganizationMember.joined_at)
    )
    return list(result.scalars().unique().all())


async def remove_org_member(db: AsyncSession, org_id: int, user_id: int) -> None:
    await db.execute(
        delete(OrganizationMember).where(
            OrganizationMember.org_id == org_id,
            OrganizationMember.user_id == user_id,
        )
    )
    await db.flush()


async def transfer_ownership(db: AsyncSession, org_id: int, current_owner_id: int, new_owner_id: int) -> None:
    await db.execute(
        update(OrganizationMember)
        .where(OrganizationMember.org_id == org_id, OrganizationMember.user_id == current_owner_id)
        .values(role="admin")
    )
    await db.execute(
        update(OrganizationMember)
        .where(OrganizationMember.org_id == org_id, OrganizationMember.user_id == new_owner_id)
        .values(role="owner")
    )
    await db.flush()


# ── Workspace CRUD ──────────────────────────────────────────────────────────
async def get_org_workspaces(db: AsyncSession, org_id: int) -> list[Workspace]:
    result = await db.execute(
        select(Workspace).where(Workspace.org_id == org_id).order_by(Workspace.created_at)
    )
    return list(result.scalars().all())


async def create_workspace(
    db: AsyncSession,
    *,
    org_id: int,
    name: str,
    description: str | None = None,
    template: str | None = None,
    created_by: int | None = None,
) -> Workspace:
    ws = Workspace(org_id=org_id, name=name, description=description, template=template)
    db.add(ws)
    await db.flush()
    if created_by:
        db.add(WorkspaceMember(workspace_id=ws.id, user_id=created_by, role="admin"))
    await db.flush()
    await db.refresh(ws)
    return ws


async def update_workspace(db: AsyncSession, ws: Workspace, **kwargs: Any) -> Workspace:
    for key, value in kwargs.items():
        if value is not None and hasattr(ws, key):
            setattr(ws, key, value)
    await db.flush()
    await db.refresh(ws)
    return ws


# ── Seed system roles & permissions ─────────────────────────────────────────
SYSTEM_PERMISSIONS = [
    ("read", "users", "Read user profiles"),
    ("write", "users", "Update user profiles"),
    ("create", "users", "Create new users"),
    ("delete", "users", "Delete users"),
    ("read", "organizations", "View organization details"),
    ("write", "organizations", "Update organization settings"),
    ("manage_billing", "organizations", "Manage billing settings"),
    ("manage_users", "organizations", "Manage organization members"),
    ("manage_modules", "organizations", "Manage module entitlements"),
    ("manage_settings", "organizations", "Manage organization settings"),
    ("read", "workspaces", "View workspaces"),
    ("write", "workspaces", "Update workspaces"),
    ("create", "workspaces", "Create workspaces"),
    ("delete", "workspaces", "Delete workspaces"),
    ("read", "roles", "View roles"),
    ("write", "roles", "Update roles"),
    ("create", "roles", "Create roles"),
    ("delete", "roles", "Delete roles"),
    ("export", "data", "Export data"),
    ("import", "data", "Import data"),
    ("approve", "content", "Approve content"),
]

SYSTEM_ROLES = [
    ("Owner", "owner", "Full access to everything", True),
    ("Super Admin", "super_admin", "Administrative access", True),
    ("Organization Admin", "org_admin", "Manage organization settings and members", True),
    ("Manager", "manager", "Manage teams and projects", True),
    ("Marketing", "marketing", "Access marketing tools", True),
    ("Sales", "sales", "Access sales tools", True),
    ("Support", "support", "Access support tools", True),
    ("Finance", "finance", "Access billing and finance", True),
    ("Developer", "developer", "Access API and integrations", True),
    ("Viewer", "viewer", "Read-only access", True),
    ("Guest", "guest", "Limited read-only access", True),
]


async def seed_permissions(db: AsyncSession) -> list[Permission]:
    """Create all system permissions if they don't exist."""
    existing = await db.execute(select(Permission))
    existing_slugs = {p.slug for p in existing.scalars().all()}

    created = []
    for action, resource, desc in SYSTEM_PERMISSIONS:
        slug = f"{resource}.{action}"
        if slug not in existing_slugs:
            perm = Permission(name=f"{action.title()} {resource}", slug=slug, description=desc, resource=resource, action=action)
            db.add(perm)
            created.append(perm)

    if created:
        await db.flush()

    result = await db.execute(select(Permission))
    return list(result.scalars().all())


async def seed_system_roles(db: AsyncSession) -> list[Role]:
    """Create system roles if they don't exist."""
    existing = await db.execute(select(Role).where(Role.is_system.is_(True)))
    existing_slugs = {r.slug for r in existing.scalars().all()}

    created = []
    for name, slug, desc, is_sys in SYSTEM_ROLES:
        if slug not in existing_slugs:
            role = Role(name=name, slug=slug, description=desc, is_system=is_sys)
            db.add(role)
            created.append(role)

    if created:
        await db.flush()

    result = await db.execute(select(Role).where(Role.is_system.is_(True)))
    return list(result.scalars().all())
