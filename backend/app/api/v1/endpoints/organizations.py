"""Phase 5 – Organization, Workspace, Team & Invitation API endpoints."""

from __future__ import annotations

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.client import client_ip
from app.database import get_db
from app.modules.identity import crud
from app.modules.identity.schemas import (
    InvitationAccept,
    InvitationBulkCreate,
    InvitationCreate,
    InvitationResponse,
    MemberRoleUpdate,
    OrganizationAccess,
    OrganizationCreate,
    OrganizationMemberResponse,
    OrganizationResponse,
    OrganizationUpdate,
    SeatSummary,
    WorkspaceCreate,
    WorkspaceResponse,
    WorkspaceUpdate,
)
from app.core import mailer
from app.core.permissions import ORG_PERMISSIONS, ROLE_PERMISSIONS, can_manage
from app.modules.billing.entitlements import (
    ensure_can_receive,
    ensure_seats,
    ensure_workspace_room,
    lock_org,
    lock_user,
    org_limits,
    owned_organization_limit,
    seats_invited,
    seats_used,
)
from app.modules.users.models import User
from app.core.dependencies import (
    ensure_org_access,
    get_current_active_user,
    get_membership,
    member_permissions,
    require_org,
    require_org_owner,
)

router = APIRouter()


# ── Organizations ───────────────────────────────────────────────────────────
@router.get("/me", response_model=list[OrganizationResponse])
async def list_my_organizations(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List all organizations the user belongs to."""
    orgs = await crud.get_user_organizations(db, user.id)
    return [OrganizationResponse.model_validate(o) for o in orgs]


@router.get("/my-invitations", response_model=list[InvitationResponse])
async def my_invitations(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get pending invitations for the current user."""
    invitations = await crud.get_user_invitations(db, user.email) if user.email else []
    return [InvitationResponse.model_validate(i) for i in invitations]


@router.post("/", response_model=OrganizationResponse, status_code=status.HTTP_201_CREATED)
async def create_organization(
    body: OrganizationCreate,
    request: Request,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new organization, within the number the plan allows."""
    await lock_user(db, user.id)
    owned, allowed = await owned_organization_limit(db, user.id)
    if owned >= allowed and not user.is_superuser:
        raise HTTPException(
            status.HTTP_402_PAYMENT_REQUIRED, f"Your plan includes {allowed} organization(s). Upgrade the plan to add more.",
        )
    org = await crud.create_organization(
        db, name=body.name, creator_id=user.id,
        slug=body.slug, logo_url=body.logo_url, domain=body.domain,
        locale=body.locale, timezone=body.timezone,
    )
    await crud.create_audit_log(
        db, user_id=user.id, org_id=org.id, action="org.created",
        description=f"Organization '{org.name}' created",
        ip_address=client_ip(request),
    )
    return OrganizationResponse.model_validate(org)


@router.get("/{org_id}", response_model=OrganizationResponse, dependencies=[Depends(require_org())])
async def get_organization(
    org_id: int,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get organization details."""
    org = await crud.get_organization_by_id(db, org_id)
    if not org:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Organization not found")
    return OrganizationResponse.model_validate(org)


@router.get("/{org_id}/access", response_model=OrganizationAccess)
async def my_access(org_id: int, user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db)):
    """What the signed-in person may do here, and how many seats the plan has left."""
    member = await ensure_org_access(db, user, org_id)
    permissions = ORG_PERMISSIONS if member is None or user.is_superuser else await member_permissions(db, member)
    limits = await org_limits(db, org_id)
    return OrganizationAccess(
        role=member.role if member else "super_admin",
        permissions=sorted(permissions),
        seats=SeatSummary(
            plan=limits.plan, limit=limits.users, devices_per_person=limits.devices,
            used=await seats_used(db, org_id), invited=await seats_invited(db, org_id),
        ),
    )


@router.patch("/{org_id}", response_model=OrganizationResponse, dependencies=[Depends(require_org("organization.manage"))])
async def update_organization(
    org_id: int,
    body: OrganizationUpdate,
    request: Request,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update organization settings."""
    org = await crud.get_organization_by_id(db, org_id)
    if not org:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Organization not found")

    updates = body.model_dump(exclude_unset=True)
    if updates:
        await crud.update_organization(db, org, **updates)
        await crud.create_audit_log(
            db, user_id=user.id, org_id=org.id, action="org.updated",
            description=f"Organization updated: {', '.join(updates.keys())}",
            ip_address=client_ip(request),
        )
    return OrganizationResponse.model_validate(org)


@router.delete("/{org_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_org_owner)])
async def delete_organization(
    org_id: int,
    request: Request,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete (archive) an organization."""
    org = await crud.get_organization_by_id(db, org_id)
    if not org:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Organization not found")
    await crud.update_organization(db, org, status="deleted")
    await crud.create_audit_log(
        db, user_id=user.id, org_id=org.id, action="org.deleted",
        description=f"Organization '{org.name}' deleted",
        ip_address=client_ip(request),
    )
    return None


# ── Team Members ────────────────────────────────────────────────────────────
@router.get("/{org_id}/members", response_model=list[OrganizationMemberResponse], dependencies=[Depends(require_org("team.read"))])
async def list_members(
    org_id: int,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List organization members."""
    members = await crud.get_org_members(db, org_id)
    return [OrganizationMemberResponse.model_validate(m) for m in members]


async def _ensure_may_give(db: AsyncSession, actor: User, me, roles: set[str]) -> None:
    """A role must rank below the giver's own, and hold nothing the giver does not hold."""
    if actor.is_superuser:
        return
    mine = await member_permissions(db, me)
    if not all(can_manage(me.role, role) and ROLE_PERMISSIONS[role] <= mine for role in roles):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "You cannot give a role with more rights than your own.")


async def _manageable(db: AsyncSession, actor: User, org_id: int, user_id: int):
    """Membership of ``user_id``, if ``actor`` ranks above them."""
    me = await ensure_org_access(db, actor, org_id, "team.manage")
    member = await get_membership(db, org_id, user_id)
    if member is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Member not found")
    if member.role == "owner":
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Transfer ownership before changing the owner.")
    if not actor.is_superuser and not can_manage(me.role, member.role):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "You can only manage people below your own role.")
    return me, member


@router.patch("/{org_id}/members/{user_id}", response_model=OrganizationMemberResponse)
async def change_member_role(
    org_id: int, user_id: int, body: MemberRoleUpdate, request: Request,
    current_user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db),
):
    """Give a member another role. Nobody can hand out a role as high as their own."""
    me, member = await _manageable(db, current_user, org_id, user_id)
    await _ensure_may_give(db, current_user, me, {body.role})
    before, member.role = member.role, body.role
    await db.flush()
    await crud.create_audit_log(
        db, user_id=current_user.id, org_id=org_id, action="team.role_changed",
        description=f"User {user_id}: {before} to {body.role}", ip_address=client_ip(request),
    )
    await db.refresh(member, ["user"])
    return OrganizationMemberResponse.model_validate(member)


@router.delete("/{org_id}/members/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_member(
    org_id: int,
    user_id: int,
    request: Request,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Remove a member from the organization. Members may remove themselves."""
    if user_id != current_user.id:
        await _manageable(db, current_user, org_id, user_id)
    else:
        member = await get_membership(db, org_id, user_id)
        if member is None:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Member not found")
        if member.role == "owner":
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Transfer ownership before leaving.")
    await crud.remove_org_member(db, org_id, user_id)
    await crud.create_audit_log(
        db, user_id=current_user.id, org_id=org_id, action="team.member_removed",
        description=f"User {user_id} removed from organization",
        ip_address=client_ip(request),
    )
    return None


@router.post("/{org_id}/transfer-ownership", dependencies=[Depends(require_org_owner)])
async def transfer_ownership(
    org_id: int,
    new_owner_id: int,
    request: Request,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Transfer organization ownership to another member."""
    # One transfer at a time, checked again afterwards: the person may no longer be the owner.
    await lock_org(db, org_id)
    me = await get_membership(db, org_id, user.id)
    if me is not None:
        await db.refresh(me)
    if not user.is_superuser and (me is None or me.role != "owner"):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Only the owner can do this.")
    if await get_membership(db, org_id, new_owner_id) is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "The new owner must already be a member.")
    if new_owner_id != user.id:
        await ensure_can_receive(db, org_id, new_owner_id)
    await crud.transfer_ownership(db, org_id, new_owner_id)
    await crud.create_audit_log(
        db, user_id=user.id, org_id=org_id, action="team.ownership_transferred",
        description=f"Ownership transferred to user {new_owner_id}",
        ip_address=client_ip(request),
    )
    return {"message": "Ownership transferred"}


# ── Invitations ─────────────────────────────────────────────────────────────
MAX_INVITATIONS_PER_DAY = 50


async def _invite(
    db: AsyncSession, background: BackgroundTasks, request: Request, user: User, org_id: int, people: list[InvitationCreate],
) -> list[InvitationResponse]:
    """Save the invitations and email each person a link."""
    can_email = mailer.email_is_configured()
    me = await get_membership(db, org_id, user.id)
    await _ensure_may_give(db, user, me, {person.role for person in people})
    if can_email and not user.email_verified:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Confirm your own email address before inviting others.")
    if await crud.count_recent_invitations(db, org_id) + len(people) > MAX_INVITATIONS_PER_DAY:
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "Too many invitations today. Try again tomorrow.")

    emails = {person.email for person in people}
    if len(emails) < len(people):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "An email address is in the list twice.")
    # Inviting someone again replaces the earlier invitation, so it takes one seat.
    await crud.cancel_invitations(db, org_id, emails)
    await ensure_seats(db, org_id, len(people))

    org = await crud.get_organization_by_id(db, org_id)
    results = []
    for person in people:
        invitation = await crud.create_invitation(
            db, org_id=org_id, email=person.email, role=person.role, invited_by=user.id, message=person.message,
        )
        result = InvitationResponse.model_validate(invitation)
        result.email_sent = can_email
        results.append(result)
        if can_email:
            background.add_task(mailer.send_invitation, person.email, user.name or user.email or "A teammate", org.name, invitation.token)
    await crud.create_audit_log(
        db, user_id=user.id, org_id=org_id, action="team.invited",
        description=f"Invited {', '.join(person.email for person in people)}",
        ip_address=client_ip(request),
    )
    # Save first: the emails must never carry links that were not stored.
    await db.commit()
    return results


@router.post("/{org_id}/invitations", response_model=InvitationResponse, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_org("team.manage"))])
async def create_invitation(
    org_id: int,
    body: InvitationCreate,
    request: Request,
    background: BackgroundTasks,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Invite a user to the organization."""
    return (await _invite(db, background, request, user, org_id, [body]))[0]


@router.post("/{org_id}/invitations/bulk", response_model=list[InvitationResponse], status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_org("team.manage"))])
async def bulk_invite(
    org_id: int,
    body: InvitationBulkCreate,
    request: Request,
    background: BackgroundTasks,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Invite several users at once."""
    return await _invite(db, background, request, user, org_id, body.invitations)


@router.get("/{org_id}/invitations", response_model=list[InvitationResponse], dependencies=[Depends(require_org("team.manage"))])
async def list_invitations(
    org_id: int,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List pending invitations for the organization."""
    invitations = await crud.get_org_invitations(db, org_id)
    return [InvitationResponse.model_validate(i) for i in invitations]


@router.delete("/{org_id}/invitations/{invitation_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_org("team.manage"))])
async def cancel_invitation(org_id: int, invitation_id: int, db: AsyncSession = Depends(get_db)):
    """Withdraw an invitation. Its link stops working and the seat is free again."""
    if not await crud.cancel_invitations(db, org_id, invitation_id=invitation_id):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Invitation not found")


@router.post("/invitations/accept")
async def accept_invitation(
    body: InvitationAccept,
    request: Request,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Accept an invitation using the token."""
    invitation = await crud.accept_invitation(db, body.token, user.id)
    if not invitation:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Invalid or expired invitation")
    await crud.create_audit_log(
        db, user_id=user.id, org_id=invitation.org_id, action="team.invitation_accepted",
        description=f"Invitation accepted for {invitation.email}",
        ip_address=client_ip(request),
    )
    return {"message": "Invitation accepted"}


# ── Workspaces ──────────────────────────────────────────────────────────────
@router.get("/{org_id}/workspaces", response_model=list[WorkspaceResponse], dependencies=[Depends(require_org())])
async def list_workspaces(
    org_id: int,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List workspaces in an organization."""
    workspaces = await crud.get_org_workspaces(db, org_id)
    return [WorkspaceResponse.model_validate(w) for w in workspaces]


@router.post("/{org_id}/workspaces", response_model=WorkspaceResponse, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_org("workspaces.manage"))])
async def create_workspace(
    org_id: int,
    body: WorkspaceCreate,
    request: Request,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new workspace, within the number the plan allows."""
    await ensure_workspace_room(db, org_id)
    ws = await crud.create_workspace(
        db, org_id=org_id, name=body.name,
        description=body.description, template=body.template,
        created_by=user.id,
    )
    await crud.create_audit_log(
        db, user_id=user.id, org_id=org_id, action="workspace.created",
        description=f"Workspace '{ws.name}' created",
        ip_address=client_ip(request),
    )
    return WorkspaceResponse.model_validate(ws)


@router.patch("/{org_id}/workspaces/{ws_id}", response_model=WorkspaceResponse, dependencies=[Depends(require_org("workspaces.manage"))])
async def update_workspace(
    org_id: int,
    ws_id: int,
    body: WorkspaceUpdate,
    request: Request,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update workspace settings."""
    from app.modules.organizations.models import Workspace
    result = await db.execute(
        select(Workspace).where(Workspace.id == ws_id, Workspace.org_id == org_id)
    )
    ws = result.scalars().first()
    if not ws:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Workspace not found")

    updates = body.model_dump(exclude_unset=True)
    if body.status == "active" and ws.status != "active":
        await ensure_workspace_room(db, org_id)
    if updates:
        await crud.update_workspace(db, ws, **updates)
    return WorkspaceResponse.model_validate(ws)
