"""Phase 5 – Role & Permission Management API endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.client import client_ip
from app.database import get_db
from app.modules.identity import crud
from app.core.permissions import ROLE_LABELS, ROLE_PERMISSIONS, can_manage
from app.modules.identity.models import Role, UserRole
from app.modules.organizations.models import OrganizationMember
from app.modules.identity.schemas import (
    BuiltInRole,
    PermissionResponse,
    RoleCreate,
    RoleResponse,
    RoleUpdate,
    UserRoleAssign,
    UserRoleResponse,
)
from app.modules.users.models import User
from app.core.dependencies import (
    current_org,
    ensure_org_access,
    get_current_active_user,
    get_membership,
    member_permissions,
)

router = APIRouter()


async def _role(db: AsyncSession, role_id: int) -> Role:
    role = await crud.get_role_by_id(db, role_id)
    if role is None or role.org_id is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Role not found")
    return role


def _slugs(role: Role) -> set[str]:
    return {link.permission.slug for link in role.permissions}


async def _ensure_may_grant(db: AsyncSession, user: User, member: OrganizationMember | None, slugs: set[str]) -> None:
    """Nobody can hand out a permission they do not hold themselves."""
    if member is not None and not user.is_superuser and not slugs <= await member_permissions(db, member):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "You cannot give a permission you do not have.")


async def _known(db: AsyncSession, ids: list[int]) -> set[str]:
    by_id = {p.id: p.slug for p in await crud.list_permissions(db)}
    if not set(ids) <= set(by_id):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Unknown permission.")
    return {by_id[i] for i in ids}


# ── Permissions ─────────────────────────────────────────────────────────────
@router.get("/permissions", response_model=list[PermissionResponse])
async def list_permissions(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List all available permissions."""
    perms = await crud.list_permissions(db)
    return [PermissionResponse.model_validate(p) for p in perms]


@router.get("/built-in", response_model=list[BuiltInRole])
async def built_in_roles(user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db)):
    """The fixed roles, and which of them the signed-in person may give to others."""
    me = await get_membership(db, await current_org(db, user), user.id)
    mine = await member_permissions(db, me) if me else set()
    return [
        BuiltInRole(
            slug=slug, name=name, description=about, permissions=sorted(ROLE_PERMISSIONS[slug]),
            can_assign=slug != "owner" and (
                user.is_superuser or (me is not None and can_manage(me.role, slug) and ROLE_PERMISSIONS[slug] <= mine)
            ),
        )
        for slug, (name, about) in ROLE_LABELS.items()
    ]


# ── Roles ───────────────────────────────────────────────────────────────────
@router.get("/", response_model=list[RoleResponse])
async def list_roles(
    org_id: int | None = None,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List the custom roles of an organization."""
    if org_id is None:
        org_id = await current_org(db, user)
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
    org_id = await current_org(db, user, "roles.manage")
    await _ensure_may_grant(db, user, await get_membership(db, org_id, user.id), await _known(db, body.permission_ids))
    if any(r.slug == body.slug for r in await crud.list_roles(db, org_id)) or body.slug in ROLE_LABELS:
        raise HTTPException(status.HTTP_409_CONFLICT, "A role with this name already exists.")
    role = await crud.create_role(
        db, name=body.name, slug=body.slug, org_id=org_id,
        description=body.description, permission_ids=sorted(set(body.permission_ids)),
    )
    await crud.create_audit_log(
        db, user_id=user.id, action="role.created",
        description=f"Role '{role.name}' created",
        ip_address=client_ip(request),
    )
    return RoleResponse.model_validate(role)


@router.get("/{role_id}", response_model=RoleResponse)
async def get_role(
    role_id: int,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get role details with permissions."""
    role = await _role(db, role_id)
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
    role = await _role(db, role_id)
    me = await ensure_org_access(db, user, role.org_id, "roles.manage")
    await _ensure_may_grant(db, user, me, _slugs(role))

    updates = body.model_dump(exclude_unset=True)
    if body.permission_ids is not None:
        await _ensure_may_grant(db, user, me, await _known(db, body.permission_ids))
        updates["permission_ids"] = sorted(set(body.permission_ids))
    role = await crud.update_role(db, role, **updates)
    await crud.create_audit_log(
        db, user_id=user.id, action="role.updated",
        description=f"Role '{role.name}' updated",
        ip_address=client_ip(request),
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
    role = await _role(db, role_id)
    me = await ensure_org_access(db, user, role.org_id, "roles.manage")
    await _ensure_may_grant(db, user, me, _slugs(role))
    await crud.delete_role(db, role_id)
    await crud.create_audit_log(
        db, user_id=user.id, action="role.deleted",
        description=f"Role '{role.name}' deleted",
        ip_address=client_ip(request),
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
    role = await _role(db, body.role_id)
    org_id = role.org_id
    me = await ensure_org_access(db, user, org_id, "roles.manage")
    target = await get_membership(db, org_id, body.user_id)
    if target is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "User is not a member of this organization.")
    if me is not None and not user.is_superuser and not can_manage(me.role, target.role):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "You can only manage people below your own role.")
    await _ensure_may_grant(db, user, me, _slugs(role))
    if any(r.role_id == role.id for r in await crud.get_user_roles(db, body.user_id, org_id)):
        raise HTTPException(status.HTTP_409_CONFLICT, "This person already has this role.")
    user_role = await crud.assign_role_to_user(
        db, body.user_id, body.role_id, org_id=org_id, granted_by=user.id,
    )
    await crud.create_audit_log(
        db, user_id=user.id, action="role.assigned",
        description=f"Role {body.role_id} assigned to user {body.user_id}",
        ip_address=client_ip(request),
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
    if assignment is None or assignment.org_id is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Assignment not found")
    me = await ensure_org_access(db, user, assignment.org_id, "roles.manage")
    target = await get_membership(db, assignment.org_id, assignment.user_id)
    if me is not None and target is not None and target.user_id != user.id and not user.is_superuser:
        if not can_manage(me.role, target.role):
            raise HTTPException(status.HTTP_403_FORBIDDEN, "You can only manage people below your own role.")
    await _ensure_may_grant(db, user, me, _slugs(await _role(db, assignment.role_id)))
    await crud.remove_role_from_user(db, assignment_id)
    await crud.create_audit_log(
        db, user_id=user.id, action="role.unassigned",
        description=f"Role assignment {assignment_id} removed",
        ip_address=client_ip(request),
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
        org_id = org_id or await current_org(db, current_user)
        await ensure_org_access(db, current_user, org_id, "roles.manage")
    user_roles = await crud.get_user_roles(db, user_id, org_id=org_id)
    return [UserRoleResponse.model_validate(ur) for ur in user_roles]
