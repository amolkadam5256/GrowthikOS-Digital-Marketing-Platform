"""Phase 5 – Role & Permission Management API endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.modules.identity import crud
from app.modules.identity.models import UserRole
from app.modules.identity.schemas import (
    PermissionResponse,
    RoleCreate,
    RoleResponse,
    RoleUpdate,
    UserRoleAssign,
    UserRoleResponse,
)
from app.modules.users.models import User
from app.core.dependencies import (
    ADMIN_ROLES,
    ensure_org_access,
    get_current_active_user,
    get_current_org_id,
    get_membership,
)

router = APIRouter()


async def _ensure_can_manage(db: AsyncSession, user: User, org_id: int | None) -> None:
    """Platform-wide roles belong to superusers; organization roles to its admins."""
    if org_id is None:
        if not user.is_superuser:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Superuser required")
        return
    await ensure_org_access(db, user, org_id, ADMIN_ROLES)


def _get_ip(request: Request) -> str:
    return request.headers.get("x-forwarded-for", request.client.host if request.client else "unknown")


# ── Permissions ─────────────────────────────────────────────────────────────
@router.get("/permissions", response_model=list[PermissionResponse])
async def list_permissions(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List all available permissions."""
    perms = await crud.list_permissions(db)
    return [PermissionResponse.model_validate(p) for p in perms]


# ── Roles ───────────────────────────────────────────────────────────────────
@router.get("/", response_model=list[RoleResponse])
async def list_roles(
    org_id: int | None = None,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List platform roles plus those of one of the user's organizations."""
    if org_id is None:
        org_id = await get_current_org_id(user, db)
    else:
        await ensure_org_access(db, user, org_id)
    roles = await crud.list_roles(db, org_id=org_id)
    return [RoleResponse.model_validate(r) for r in roles]


@router.post("/", response_model=RoleResponse, status_code=status.HTTP_201_CREATED)
async def create_role(
    body: RoleCreate,
    request: Request,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a custom role in the user's organization."""
    org_id = await get_current_org_id(user, db)
    await _ensure_can_manage(db, user, org_id)
    role = await crud.create_role(
        db, name=body.name, slug=body.slug, org_id=org_id,
        description=body.description, permission_ids=body.permission_ids,
    )
    await crud.create_audit_log(
        db, user_id=user.id, action="role.created",
        description=f"Role '{role.name}' created",
        ip_address=_get_ip(request),
    )
    return RoleResponse.model_validate(role)


@router.get("/{role_id}", response_model=RoleResponse)
async def get_role(
    role_id: int,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get role details with permissions."""
    role = await crud.get_role_by_id(db, role_id)
    if not role:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Role not found")
    if role.org_id is not None:
        await ensure_org_access(db, user, role.org_id)
    return RoleResponse.model_validate(role)


@router.patch("/{role_id}", response_model=RoleResponse)
async def update_role(
    role_id: int,
    body: RoleUpdate,
    request: Request,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update a role."""
    role = await crud.get_role_by_id(db, role_id)
    if not role:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Role not found")
    if role.is_system:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Cannot modify system roles")
    await _ensure_can_manage(db, user, role.org_id)

    updates = body.model_dump(exclude_unset=True)
    role = await crud.update_role(db, role, **updates)
    await crud.create_audit_log(
        db, user_id=user.id, action="role.updated",
        description=f"Role '{role.name}' updated",
        ip_address=_get_ip(request),
    )
    return RoleResponse.model_validate(role)


@router.delete("/{role_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_role(
    role_id: int,
    request: Request,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a custom role."""
    role = await crud.get_role_by_id(db, role_id)
    if not role:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Role not found")
    if role.is_system:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Cannot delete system roles")
    await _ensure_can_manage(db, user, role.org_id)
    await crud.delete_role(db, role_id)
    await crud.create_audit_log(
        db, user_id=user.id, action="role.deleted",
        description=f"Role '{role.name}' deleted",
        ip_address=_get_ip(request),
    )
    return None


# ── User Role Assignments ───────────────────────────────────────────────────
@router.post("/assign", response_model=UserRoleResponse, status_code=status.HTTP_201_CREATED)
async def assign_role(
    body: UserRoleAssign,
    request: Request,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Assign a role to a member of an organization."""
    await _ensure_can_manage(db, user, body.org_id)
    role = await crud.get_role_by_id(db, body.role_id)
    if role is None or role.org_id not in (None, body.org_id):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Role not found")
    if body.org_id is not None and await get_membership(db, body.org_id, body.user_id) is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "User is not a member of this organization.")
    if role.slug == "super_admin" and not user.is_superuser:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Superuser required")
    user_role = await crud.assign_role_to_user(
        db, body.user_id, body.role_id, org_id=body.org_id, granted_by=user.id,
    )
    await crud.create_audit_log(
        db, user_id=user.id, action="role.assigned",
        description=f"Role {body.role_id} assigned to user {body.user_id}",
        ip_address=_get_ip(request),
    )
    return UserRoleResponse.model_validate(user_role)


@router.delete("/assignments/{assignment_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_role_assignment(
    assignment_id: int,
    request: Request,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Remove a role assignment from a user."""
    assignment = await db.get(UserRole, assignment_id)
    if assignment is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Assignment not found")
    await _ensure_can_manage(db, user, assignment.org_id)
    await crud.remove_role_from_user(db, assignment_id)
    await crud.create_audit_log(
        db, user_id=user.id, action="role.unassigned",
        description=f"Role assignment {assignment_id} removed",
        ip_address=_get_ip(request),
    )
    return None


@router.get("/user/{user_id}", response_model=list[UserRoleResponse])
async def get_user_roles(
    user_id: int,
    org_id: int | None = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get all roles assigned to a user (your own, or as an organization admin)."""
    if user_id != current_user.id:
        await _ensure_can_manage(db, current_user, org_id)
    user_roles = await crud.get_user_roles(db, user_id, org_id=org_id)
    return [UserRoleResponse.model_validate(ur) for ur in user_roles]


# ── Seed System Data ────────────────────────────────────────────────────────
@router.post("/seed", status_code=status.HTTP_201_CREATED)
async def seed_system_data(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Seed system permissions and roles (admin only)."""
    if not user.is_superuser:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Superuser required")
    permissions = await crud.seed_permissions(db)
    roles = await crud.seed_system_roles(db)
    return {
        "permissions_created": len(permissions),
        "roles_created": len(roles),
    }
