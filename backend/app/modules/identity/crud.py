"""Phase 5 – CRUD operations for identity & access management."""

from __future__ import annotations

import asyncio
import secrets
from datetime import datetime, timedelta, timezone
from typing import Any

from sqlalchemy import select, update, delete, func
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.utils.helpers import is_past
from app.core.permissions import ORG_PERMISSIONS
from app.core.security import check_password, hash_password
from app.modules.users.models import User
from app.modules.organizations.models import (
    Organization,
    OrganizationMember,
    Workspace,
    WorkspaceMember,
)
from app.modules.billing.entitlements import ensure_seats
from app.modules.identity.models import (
    SocialAccount,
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
    result = await db.execute(select(User).where(User.email == email.strip().lower()))
    return result.scalars().first()


async def get_user_by_id(db: AsyncSession, user_id: int) -> User | None:
    result = await db.execute(select(User).where(User.id == user_id))
    return result.scalars().first()


async def get_user_by_phone(db: AsyncSession, phone: str) -> User | None:
    result = await db.execute(select(User).where(User.phone == phone))
    return result.scalars().first()


async def create_user(
    db: AsyncSession,
    *,
    email: str | None,
    password: str | None,
    name: str,
    phone: str | None = None,
    account_type: str = "personal",
) -> User:
    """Create an account. Without a password it can only be opened with a social login."""
    user = User(
        email=email,
        hashed_password=await asyncio.to_thread(hash_password, password or secrets.token_urlsafe(32)),
        has_password=password is not None,
        name=name,
        phone=phone,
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
    user.hashed_password = await asyncio.to_thread(hash_password, new_password)
    user.has_password = True
    user.password_changed_at = datetime.now(timezone.utc)
    user.failed_login_attempts = 0
    await db.flush()


async def password_was_used(db: AsyncSession, user: User, password: str, limit: int = 4) -> bool:
    """True for the current password and the few before it."""
    result = await db.execute(
        select(PasswordHistory.hashed_password)
        .where(PasswordHistory.user_id == user.id)
        .order_by(PasswordHistory.created_at.desc())
        .limit(limit)
    )
    for old in [user.hashed_password, *result.scalars()]:
        if await check_password(password, old):
            return True
    return False


async def record_login(db: AsyncSession, user: User, ip_address: str | None = None) -> None:
    user.last_login = datetime.now(timezone.utc)
    user.last_login_ip = ip_address
    user.failed_login_attempts = 0
    user.locked_until = None
    await db.flush()


async def count_failed_logins(db: AsyncSession, user: User, ip_address: str) -> tuple[int, int]:
    """Wrong passwords in the last 15 minutes: (from this address, from everywhere).

    Counted per address, so a stranger cannot lock the owner out by guessing.
    """
    since = datetime.now(timezone.utc) - timedelta(minutes=15)
    if user.password_changed_at and user.password_changed_at > since:
        since = user.password_changed_at
    result = await db.execute(
        select(func.count().filter(SecurityEvent.ip_address == ip_address), func.count())
        .select_from(SecurityEvent)
        .where(SecurityEvent.user_id == user.id, SecurityEvent.event_type == "failed_login", SecurityEvent.created_at > since)
    )
    return tuple(result.one())


async def unlink_all_social_accounts(db: AsyncSession, user_id: int) -> None:
    await db.execute(delete(SocialAccount).where(SocialAccount.user_id == user_id))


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
) -> SocialAccount:
    account = SocialAccount(
        user_id=user_id,
        provider=provider,
        provider_user_id=provider_user_id,
        email=email,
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
    session_id: int,
    device_info: str | None = None,
    ip_address: str | None = None,
) -> RefreshTokenRecord:
    record = RefreshTokenRecord(
        user_id=user_id,
        session_id=session_id,
        token_hash=token_hash,
        expires_at=expires_at,
        device_info=device_info,
        ip_address=ip_address,
    )
    db.add(record)
    await db.flush()
    return record


async def lock_refresh_token(db: AsyncSession, token_hash: str) -> RefreshTokenRecord | None:
    """The stored token, used or not. Locked, so two requests cannot both swap it."""
    result = await db.execute(
        select(RefreshTokenRecord).where(RefreshTokenRecord.token_hash == token_hash)
        .with_for_update().execution_options(populate_existing=True)
    )
    return result.scalars().first()


async def end_all_sessions(db: AsyncSession, user_id: int, keep: int | None = None) -> None:
    """Close every login of a user, except ``keep``."""
    sessions = update(UserSession).where(UserSession.user_id == user_id, UserSession.is_active.is_(True))
    tokens = update(RefreshTokenRecord).where(
        RefreshTokenRecord.user_id == user_id, RefreshTokenRecord.is_revoked.is_(False),
    )
    if keep is not None:
        sessions = sessions.where(UserSession.id != keep)
        tokens = tokens.where(RefreshTokenRecord.session_id.is_distinct_from(keep))
    await db.execute(sessions.values(is_active=False))
    await db.execute(tokens.values(is_revoked=True, revoked_at=datetime.now(timezone.utc)))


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
    device_hash: str | None = None,
    remember: bool = False,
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
        device_hash=device_hash,
        remember=remember,
    )
    db.add(session)
    await db.flush()
    await db.refresh(session)
    return session


async def get_live_sessions(db: AsyncSession, user_id: int) -> list[UserSession]:
    result = await db.execute(
        select(UserSession)
        .where(
            UserSession.user_id == user_id, UserSession.is_active.is_(True),
            UserSession.expires_at > datetime.now(timezone.utc),
        )
        .order_by(UserSession.last_activity_at.desc())
    )
    return list(result.scalars().all())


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
        created_at=datetime.now(timezone.utc),  # the moment itself, not the start of the transaction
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
async def list_roles(db: AsyncSession, org_id: int) -> list[Role]:
    query = select(Role).options(selectinload(Role.permissions).selectinload(RolePermission.permission))
    query = query.where(Role.org_id == org_id)
    query = query.order_by(Role.name)
    result = await db.execute(query)
    return list(result.scalars().unique().all())


async def get_role_by_id(db: AsyncSession, role_id: int) -> Role | None:
    result = await db.execute(
        select(Role)
        .options(selectinload(Role.permissions).selectinload(RolePermission.permission))
        .where(Role.id == role_id)
        .execution_options(populate_existing=True)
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

    return await get_role_by_id(db, role.id)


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
    db.expire(role)
    return await get_role_by_id(db, role.id)


async def delete_role(db: AsyncSession, role_id: int) -> None:
    role = await get_role_by_id(db, role_id)
    if role and not role.is_system:
        await db.delete(role)
        await db.flush()


async def list_permissions(db: AsyncSession) -> list[Permission]:
    """The permissions in app/core/permissions.py, added to the table when they are new."""
    async def stored() -> dict[str, Permission]:
        result = await db.execute(select(Permission).where(Permission.slug.in_(ORG_PERMISSIONS)))
        return {p.slug: p for p in result.scalars()}

    found = await stored()
    missing = [slug for slug in ORG_PERMISSIONS if slug not in found]
    if missing:
        rows = [
            {"slug": slug, "name": ORG_PERMISSIONS[slug], "description": ORG_PERMISSIONS[slug],
             "resource": slug.split(".")[0], "action": slug.split(".")[1]}
            for slug in missing
        ]
        await db.execute(insert(Permission).values(rows).on_conflict_do_nothing(index_elements=["slug"]))
        found = await stored()
    return [found[slug] for slug in ORG_PERMISSIONS]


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


async def cancel_invitations(
    db: AsyncSession, org_id: int, emails: set[str] | None = None, invitation_id: int | None = None,
) -> int:
    query = update(Invitation).where(Invitation.org_id == org_id, Invitation.status == "pending")
    query = query.where(Invitation.id == invitation_id) if invitation_id else query.where(func.lower(Invitation.email).in_(emails or ()))
    return (await db.execute(query.values(status="canceled"))).rowcount


async def get_invitation_by_token(db: AsyncSession, token: str) -> Invitation | None:
    result = await db.execute(select(Invitation).where(Invitation.token == token).with_for_update())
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
    if invitee is None or not invitee.email or invitee.email != invitation.email.lower():
        return None
    already = await db.execute(
        select(OrganizationMember).where(
            OrganizationMember.org_id == invitation.org_id,
            OrganizationMember.user_id == user_id,
        )
    )
    if already.scalars().first() is not None:
        invitation.status = "accepted"
        await db.flush()
        return invitation

    # The plan may have changed, or other people joined, since this was sent.
    await ensure_seats(db, invitation.org_id, 1, count_invited=False)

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
        .where(
            OrganizationMember.user_id == user_id, OrganizationMember.status == "active", Organization.status == "active",
        )
        .order_by(OrganizationMember.id)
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
    await db.execute(delete(UserRole).where(UserRole.org_id == org_id, UserRole.user_id == user_id))
    await db.flush()


async def transfer_ownership(db: AsyncSession, org_id: int, new_owner_id: int) -> None:
    await db.execute(
        update(OrganizationMember)
        .where(OrganizationMember.org_id == org_id, OrganizationMember.role == "owner")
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
