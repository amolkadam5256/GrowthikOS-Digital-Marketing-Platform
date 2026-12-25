"""Phase 5 – Security Center, Session Management & Audit Log API endpoints."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query, Request, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.endpoints.auth import RESET_LIFETIME, _issue_token
from app.core import mailer
from app.core.client import client_ip
from app.core.permissions import can_manage
from app.core.places import nearest_town
from app.database import get_db
from app.modules.billing.entitlements import user_limits
from app.modules.identity import crud, login_watch
from app.modules.identity.schemas import (
    AuditLogResponse,
    NotMeRequest,
    PositionRequest,
    SecurityDashboardResponse,
    SecurityEventResponse,
    MFAStatusResponse,
    SessionResponse,
    TeamLogin,
)
from app.modules.users.models import User
from app.core.dependencies import (
    end_session,
    ensure_org_access,
    get_current_active_user,
    get_current_session,
    get_membership,
    member_permissions,
)
from app.modules.identity.models import SecurityEvent, UserSession
from app.utils.helpers import is_past

router = APIRouter()


# ── Security Center ─────────────────────────────────────────────────────────
@router.get("/dashboard")
async def security_dashboard(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get security dashboard overview."""
    events = await crud.get_security_events(db, user.id, limit=20)
    sessions = await crud.get_live_sessions(db, user.id)
    remaining = await crud.get_recovery_codes_remaining(db, user.id)

    failed_count = sum(1 for e in events if e.event_type == "failed_login" and not e.resolved)

    password_status = "good"
    if user.password_expires_at:
        if is_past(user.password_expires_at):
            password_status = "expired"
        elif is_past(user.password_expires_at - timedelta(days=7)):
            password_status = "expiring"

    return SecurityDashboardResponse(
        login_history=[SecurityEventResponse.model_validate(e) for e in events[:10]],
        active_sessions=[SessionResponse.model_validate(s) for s in sessions if s.is_active],
        failed_attempts=failed_count,
        mfa_status=MFAStatusResponse(
            enabled=user.mfa_enabled,
            method=user.mfa_type,
            recovery_codes_remaining=remaining,
        ),
        password_status=password_status,
        security_alerts=[
            SecurityEventResponse.model_validate(e)
            for e in events
            if e.severity in ("warning", "critical") and not e.resolved
        ],
    )


@router.get("/events", response_model=list[SecurityEventResponse])
async def list_security_events(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
    limit: int = Query(default=50, le=200),
):
    """List security events for current user."""
    events = await crud.get_security_events(db, user.id, limit=limit)
    return [SecurityEventResponse.model_validate(e) for e in events]


@router.post("/events/{event_id}/resolve")
async def resolve_security_event(
    event_id: int,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Mark a security event as resolved."""
    if not await crud.resolve_security_event(db, event_id, user.id):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Event not found")
    return {"message": "Event resolved"}


# ── Sessions ────────────────────────────────────────────────────────────────
@router.get("/sessions", response_model=list[SessionResponse])
async def list_sessions(
    user: User = Depends(get_current_active_user),
    current: UserSession = Depends(get_current_session),
    db: AsyncSession = Depends(get_db),
):
    """List the devices this account is signed in on."""
    sessions = [SessionResponse.model_validate(s) for s in await crud.get_live_sessions(db, user.id)]
    for session in sessions:
        session.is_current = session.id == current.id
    return sessions


@router.delete("/sessions/{session_id}", status_code=status.HTTP_204_NO_CONTENT)
async def revoke_session(
    session_id: int,
    request: Request,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Revoke a specific session."""
    session = await db.get(UserSession, session_id)
    if session is None or session.user_id != user.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Session not found")
    await end_session(db, session_id)
    await crud.create_audit_log(
        db, user_id=user.id, action="session.revoked",
        description=f"Session {session_id} revoked",
        ip_address=client_ip(request),
    )
    return None


@router.post("/sessions/revoke-others", status_code=status.HTTP_204_NO_CONTENT)
async def revoke_other_sessions(
    request: Request,
    current: UserSession = Depends(get_current_session),
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Revoke all sessions except the current one."""
    await crud.end_all_sessions(db, user.id, keep=current.id)
    await crud.create_audit_log(
        db, user_id=user.id, action="session.revoke_others",
        description="All other sessions revoked",
        ip_address=client_ip(request),
    )
    return None


@router.get("/logins", response_model=list[SessionResponse])
async def list_logins(
    user: User = Depends(get_current_active_user), current: UserSession = Depends(get_current_session),
    db: AsyncSession = Depends(get_db), limit: int = Query(default=20, ge=1, le=100),
):
    """The latest logins of this account, also the ones that ended."""
    rows = (await db.execute(
        select(UserSession).where(UserSession.user_id == user.id).order_by(UserSession.id.desc()).limit(limit)
    )).scalars()
    logins = []
    for row in rows:
        login = SessionResponse.model_validate(row)
        login.is_active, login.is_current = row.is_active and not is_past(row.expires_at), row.id == current.id
        logins.append(login)
    return logins


# ── Place of this login ─────────────────────────────────────────────────────
@router.post("/location", response_model=SessionResponse)
async def share_place(body: PositionRequest, session: UserSession = Depends(get_current_session), _: User = Depends(get_current_active_user)):
    """Keep the nearest town for this login. The position itself is not stored."""
    place = nearest_town(body.latitude, body.longitude, body.accuracy)
    if place is None:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "No known town is near this place. Only towns in India are known so far.")
    session.location, session.region = place.label, place.region
    session.location_source, session.accuracy_km = place.source, place.accuracy_km
    return session


@router.delete("/location", status_code=status.HTTP_204_NO_CONTENT)
async def forget_place(session: UserSession = Depends(get_current_session), _: User = Depends(get_current_active_user)):
    session.location = session.region = session.location_source = session.accuracy_km = None
    session.is_new_place = False


# ── "This was not me", from the email ───────────────────────────────────────
@router.post("/not-me")
async def not_me(body: NotMeRequest, request: Request, background: BackgroundTasks, db: AsyncSession = Depends(get_db)):
    """Works without a login: the owner may be locked out. The link went to a confirmed address only."""
    user = await login_watch.close_account_doors(db, body.token)
    user.verification_token = None  # An earlier link must not hold back the new one.
    email, token = user.email, _issue_token(user, "reset", RESET_LIFETIME)
    await crud.create_audit_log(
        db, user_id=user.id, action="auth.not_me", description="Owner reported a login, everything was signed out",
        ip_address=client_ip(request),
    )
    await db.commit()
    background.add_task(mailer.send_password_reset, email, token)
    return {"message": "Every device is signed out. We sent you an email to choose a new password."}


# ── Logins of the team ──────────────────────────────────────────────────────
@router.get("/team-sessions", response_model=list[TeamLogin])
async def team_logins(org_id: int, user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db)):
    me = await ensure_org_access(db, user, org_id, "audit.read")
    may_end = user.is_superuser or "team.manage" in await member_permissions(db, me)
    members = [m for m in await crud.get_org_members(db, org_id) if m.status == "active" and m.user]
    ids, now = [m.user_id for m in members], datetime.now(timezone.utc)

    newest = select(func.max(UserSession.id)).where(UserSession.user_id.in_(ids)).group_by(UserSession.user_id)
    last = {s.user_id: s for s in (await db.execute(select(UserSession).where(UserSession.id.in_(newest)))).scalars()}
    live: dict[int, list[UserSession]] = {}
    for session in (await db.execute(select(UserSession).where(
        UserSession.user_id.in_(ids), UserSession.is_active.is_(True), UserSession.expires_at > now,
    ))).scalars():
        live.setdefault(session.user_id, []).append(session)
    wrong = dict((await db.execute(
        select(SecurityEvent.user_id, func.count()).where(
            SecurityEvent.user_id.in_(ids), SecurityEvent.event_type.in_(("failed_login", "failed_code")),
            SecurityEvent.created_at > now - timedelta(days=7),
        ).group_by(SecurityEvent.user_id)
    )).tuples().all())

    rows = []
    for m in members:
        session, mine = last.get(m.user_id), live.get(m.user_id, [])
        rows.append(TeamLogin(
            user_id=m.user_id, name=m.user.name, email=m.user.email, role=m.role, active_sessions=len(mine),
            devices_allowed=(await user_limits(db, m.user_id)).devices, last_login=m.user.last_login,
            last_active=max((s.last_activity_at for s in mine), default=session.last_activity_at if session else None),
            device=f"{session.browser} on {session.os}" if session else None,
            location=session.location if session else None, location_source=session.location_source if session else None,
            accuracy_km=session.accuracy_km if session else None,
            new_device=any(s.is_new_device for s in mine), new_place=any(s.is_new_place for s in mine),
            wrong_tries=wrong.get(m.user_id, 0), two_step=bool(m.user.mfa_enabled),
            can_sign_out=may_end and m.user_id != user.id and (user.is_superuser or can_manage(me.role, m.role)),
        ))
    return rows


@router.post("/team/{user_id}/sign-out", status_code=status.HTTP_204_NO_CONTENT)
async def sign_out_member(
    user_id: int, org_id: int, request: Request, user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db),
):
    """End every login of a member, for a lost phone or a person who left."""
    me = await ensure_org_access(db, user, org_id, "team.manage")
    member = await get_membership(db, org_id, user_id)
    if member is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Member not found")
    if user_id == user.id:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Sign out your own devices on the security page.")
    if not user.is_superuser and not can_manage(me.role, member.role):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "You can only manage people below your own role.")
    await crud.end_all_sessions(db, user_id)
    await crud.create_security_event(db, user_id=user_id, event_type="signed_out_by_admin", description="Signed out by a manager")
    await crud.create_audit_log(
        db, user_id=user.id, org_id=org_id, action="session.member_signed_out", resource_type="user", resource_id=user_id,
        description="Signed a member out on all devices", ip_address=client_ip(request),
    )


# ── Audit Logs ──────────────────────────────────────────────────────────────
@router.get("/audit-logs", response_model=list[AuditLogResponse])
async def list_audit_logs(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
    org_id: int | None = None,
    action: str | None = None,
    limit: int = Query(default=50, le=200),
    offset: int = Query(default=0, ge=0),
):
    """Your own activity, or the whole organization's with ``org_id`` and the right to see it."""
    if org_id is not None:
        await ensure_org_access(db, user, org_id, "audit.read")
    logs = await crud.get_audit_logs(
        db, user_id=None if org_id is not None else user.id, org_id=org_id, action=action,
        limit=limit, offset=offset,
    )
    return [AuditLogResponse.model_validate(log) for log in logs]
