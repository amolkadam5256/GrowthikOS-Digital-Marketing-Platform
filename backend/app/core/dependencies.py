"""Who is calling, which organization they work in, and whether they may do this."""

from datetime import datetime, timedelta, timezone

from fastapi import Cookie, Depends, HTTPException, Request, status
from jose import JWTError
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.client import chosen_org, client_ip, device_fingerprint
from app.core.permissions import ORG_PERMISSIONS, ROLE_PERMISSIONS
from app.core.security import decode_token
from app.database import get_db
from app.modules.billing.entitlements import has_seat
from app.modules.identity.models import (
    Permission,
    PlatformStaff,
    RefreshTokenRecord,
    Role,
    RolePermission,
    SecurityEvent,
    UserRole,
    UserSession,
)
from app.modules.organizations.models import Organization, OrganizationMember
from app.modules.users.models import User
from app.utils.helpers import is_past

ACTIVITY_STEP = timedelta(minutes=5)


def _unauthorized(detail: str) -> HTTPException:
    return HTTPException(status.HTTP_401_UNAUTHORIZED, detail, headers={"WWW-Authenticate": "Bearer"})


# ── Session ─────────────────────────────────────────────────────────────────
async def end_session(db: AsyncSession, session_id: int) -> None:
    """Close one login. Its access and refresh tokens stop working at once."""
    await db.execute(update(UserSession).where(UserSession.id == session_id).values(is_active=False))
    await db.execute(
        update(RefreshTokenRecord)
        .where(RefreshTokenRecord.session_id == session_id, RefreshTokenRecord.is_revoked.is_(False))
        .values(is_revoked=True, revoked_at=datetime.now(timezone.utc))
    )


async def report_stolen_login(db: AsyncSession, session: UserSession, request: Request, what: str) -> None:
    """A login turned up somewhere it does not belong: close it and tell the owner."""
    await end_session(db, session.id)
    db.add(SecurityEvent(
        user_id=session.user_id, event_type="copied_login", severity="critical", description=what,
        ip_address=client_ip(request), user_agent=request.headers.get("user-agent", "")[:500],
    ))
    await db.commit()  # The refusal that follows would roll this back.


async def get_current_session(
    request: Request,
    access_token: str | None = Cookie(default=None),
    db: AsyncSession = Depends(get_db),
) -> UserSession:
    """The live login behind this request. A token alone is not enough."""
    token = access_token
    if token is None:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header.removeprefix("Bearer ").strip()
    if token is None:
        raise _unauthorized("Not authenticated.")
    try:
        payload = decode_token(token)
        if payload.get("type") != "access":
            raise ValueError("Not an access token")
        session_id, user_id = int(payload["sid"]), int(payload["sub"])
    except (KeyError, TypeError, ValueError, JWTError):
        raise _unauthorized("Please sign in again.")

    session = await db.get(UserSession, session_id, populate_existing=True)
    if session is None or session.user_id != user_id or not session.is_active or is_past(session.expires_at):
        raise _unauthorized("This login has ended. Please sign in again.")
    if session.device_hash != device_fingerprint(request):
        await report_stolen_login(db, session, request, "A login was opened in a different browser or device, so it was closed.")
        raise _unauthorized("This login belongs to another browser. Please sign in again.")

    last = session.last_activity_at
    if last is None or is_past(last + ACTIVITY_STEP):
        session.last_activity_at = datetime.now(timezone.utc)
        session.ip_address = client_ip(request)
    return session


async def get_current_user(
    session: UserSession = Depends(get_current_session),
    db: AsyncSession = Depends(get_db),
) -> User:
    user = await db.get(User, session.user_id)
    if user is None:
        raise _unauthorized("Please sign in again.")
    return user


async def get_current_active_user(user: User = Depends(get_current_user)) -> User:
    if not user.is_active or user.status == "suspended":
        raise HTTPException(status.HTTP_403_FORBIDDEN, "This account is suspended. Please contact support.")
    return user


# ── Growthik staff ──────────────────────────────────────────────────────────
async def get_current_active_superuser(user: User = Depends(get_current_active_user)) -> User:
    if not user.is_superuser:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Insufficient privileges.")
    return user


async def platform_permissions(db: AsyncSession, user: User) -> set[str]:
    from app.core.permissions import PLATFORM_PERMISSIONS

    if user.is_superuser:
        return set(PLATFORM_PERMISSIONS)
    staff = await db.get(PlatformStaff, user.id)
    return set(staff.permissions) & set(PLATFORM_PERMISSIONS) if staff else set()


def require_platform(permission: str):
    async def check(user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db)) -> User:
        if permission not in await platform_permissions(db, user):
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Insufficient privileges.")
        return user

    return check


# ── Organization access ─────────────────────────────────────────────────────
async def get_membership(db: AsyncSession, org_id: int, user_id: int) -> OrganizationMember | None:
    """The user's active membership in an organization that is still open, if any."""
    result = await db.execute(
        select(OrganizationMember)
        .join(Organization, Organization.id == OrganizationMember.org_id)
        .where(
            OrganizationMember.org_id == org_id,
            OrganizationMember.user_id == user_id,
            OrganizationMember.status == "active",
            Organization.status == "active",
        )
    )
    return result.scalars().first()


async def member_permissions(db: AsyncSession, member: OrganizationMember) -> set[str]:
    """Permissions of the built-in role plus the custom roles this member was given."""
    allowed = set(ROLE_PERMISSIONS.get(member.role, frozenset()))
    extra = await db.execute(
        select(Permission.slug)
        .join(RolePermission, RolePermission.permission_id == Permission.id)
        .join(Role, Role.id == RolePermission.role_id)
        .join(UserRole, UserRole.role_id == Role.id)
        .where(UserRole.user_id == member.user_id, UserRole.org_id == member.org_id, Role.org_id == member.org_id)
    )
    return allowed | (set(extra.scalars()) & set(ORG_PERMISSIONS))


async def ensure_org_access(
    db: AsyncSession, user: User, org_id: int, permission: str | None = None,
) -> OrganizationMember | None:
    """Raise unless the user works in the organization and holds ``permission``.

    Returns the membership, or None for a super admin who is not a member.
    """
    member = await get_membership(db, org_id, user.id)
    if member is None:
        if user.is_superuser:
            return None
        # 404, not 403: do not reveal which organization ids exist.
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Organization not found")
    if not await has_seat(db, member):
        raise HTTPException(
            status.HTTP_402_PAYMENT_REQUIRED,
            "This organization's plan has no seat for you. Ask the owner to upgrade the plan.",
        )
    if permission and not user.is_superuser and permission not in await member_permissions(db, member):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "You do not have permission to do this.")
    return member


def require_org(permission: str | None = None):
    """For routes with ``org_id`` in the address."""

    async def check(
        org_id: int, user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db),
    ) -> OrganizationMember | None:
        return await ensure_org_access(db, user, org_id, permission)

    return check


async def require_org_owner(
    org_id: int, user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db),
) -> None:
    member = await ensure_org_access(db, user, org_id)
    if not user.is_superuser and (member is None or member.role != "owner"):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Only the owner can do this.")


async def current_org(db: AsyncSession, user: User, permission: str | None = None) -> int:
    """The organization chosen in the app (X-Org-Id), or the first one the user can work in."""
    wanted = chosen_org.get()
    if wanted is not None:
        await ensure_org_access(db, user, wanted, permission)
        return wanted
    result = await db.execute(
        select(OrganizationMember)
        .join(Organization, Organization.id == OrganizationMember.org_id)
        .where(
            OrganizationMember.user_id == user.id, OrganizationMember.status == "active", Organization.status == "active",
        )
        .order_by(OrganizationMember.id)
    )
    for member in result.scalars().all():
        if await has_seat(db, member):
            await ensure_org_access(db, user, member.org_id, permission)
            return member.org_id
    raise HTTPException(status.HTTP_400_BAD_REQUEST, "You are not a member of an organization.")


def org_with(permission: str | None = None):
    """Dependency: id of the current organization, after checking ``permission`` in it."""

    async def resolve(
        user: User = Depends(get_current_active_user),
        db: AsyncSession = Depends(get_db),
    ) -> int:
        return await current_org(db, user, permission)

    return resolve


get_current_org_id = org_with()


async def marketing_access(
    request: Request, user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db),
) -> None:
    """Email and WhatsApp routes: reading and changing are separate permissions."""
    area = "contacts" if "/contacts" in request.url.path or "/lists" in request.url.path else "campaigns"
    await current_org(db, user, f"{area}.{'read' if request.method == 'GET' else 'write'}")
