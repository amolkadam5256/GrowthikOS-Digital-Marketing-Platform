"""Phase 5 – Security Center, Session Management & Audit Log API endpoints."""

from __future__ import annotations

from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.client import client_ip
from app.database import get_db
from app.modules.identity import crud
from app.modules.identity.schemas import (
    AuditLogResponse,
    SecurityDashboardResponse,
    SecurityEventResponse,
    MFAStatusResponse,
    SessionResponse,
)
from app.modules.users.models import User
from app.core.dependencies import end_session, ensure_org_access, get_current_active_user, get_current_session
from app.modules.identity.models import UserSession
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
