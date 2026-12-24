from fastapi import Cookie, Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from jose import JWTError

from app.core.config import get_settings
from app.core.security import decode_token
from app.database import get_db
from app.modules.users.crud import get_user_by_email
from app.modules.organizations.models import OrganizationMember
from app.modules.users.models import User

settings = get_settings()


async def get_current_user(
    request: Request,
    access_token: str | None = Cookie(default=None),
    db: AsyncSession = Depends(get_db),
) -> User:
    token = access_token
    if token is None:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header.removeprefix("Bearer ").strip()

    if token is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        payload = decode_token(token)
        if payload.get("type") != "access":
            raise ValueError("Not an access token")
        email = payload.get("sub")
        if email is None:
            raise ValueError("Token missing subject")
    except (ValueError, JWTError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication credentials.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user = await get_user_by_email(db, email)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user


async def get_current_active_user(user: User = Depends(get_current_user)) -> User:
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user profile.",
        )
    return user


async def get_current_active_superuser(user: User = Depends(get_current_active_user)) -> User:
    if not user.is_superuser:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient privileges.",
        )
    return user


# ── Organization access ──────────────────────────────────────────────────────
ADMIN_ROLES = ("owner", "admin")


async def get_membership(db: AsyncSession, org_id: int, user_id: int) -> OrganizationMember | None:
    """Return the user's active membership in an organization, if any."""
    result = await db.execute(
        select(OrganizationMember).where(
            OrganizationMember.org_id == org_id,
            OrganizationMember.user_id == user_id,
            OrganizationMember.status == "active",
        )
    )
    return result.scalars().first()


async def ensure_org_access(
    db: AsyncSession,
    user: User,
    org_id: int,
    roles: tuple[str, ...] | None = None,
) -> None:
    """Raise unless the user belongs to the organization (with one of ``roles``)."""
    if user.is_superuser:
        return
    member = await get_membership(db, org_id, user.id)
    if member is None:
        # 404, not 403: do not reveal which organization ids exist.
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Organization not found")
    if roles and member.role not in roles:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "You do not have permission to do this.")


async def require_org_member(
    org_id: int,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> None:
    await ensure_org_access(db, user, org_id)


async def require_org_admin(
    org_id: int,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> None:
    await ensure_org_access(db, user, org_id, ADMIN_ROLES)


async def require_org_owner(
    org_id: int,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> None:
    await ensure_org_access(db, user, org_id, ("owner",))


async def get_current_org_id(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> int:
    """Id of the organization the user is working in (their first membership)."""
    result = await db.execute(
        select(OrganizationMember.org_id)
        .where(OrganizationMember.user_id == user.id, OrganizationMember.status == "active")
        .order_by(OrganizationMember.id)
        .limit(1)
    )
    org_id = result.scalars().first()
    if org_id is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "User is not a member of an organization.")
    return org_id
