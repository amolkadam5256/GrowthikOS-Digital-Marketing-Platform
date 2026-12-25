"""Notices what is unusual about a login: a new device, a new state, or one address trying many accounts."""

from __future__ import annotations

import asyncio
import secrets
from datetime import datetime, timedelta, timezone

from fastapi import BackgroundTasks, HTTPException, Request, Response, status
from jose import jwt
from sqlalchemy import delete, func, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.core import mailer
from app.core.client import client_ip, user_agent
from app.core.config import get_settings
from app.core.places import place_of_ip
from app.core.security import decode_token, hash_password, hash_token
from app.modules.identity import crud, two_step
from app.modules.identity.models import KnownDevice, SecurityEvent, SocialAccount, UserSession
from app.modules.users.models import User

settings = get_settings()
_notices: set[asyncio.Task] = set()  # keeps a running task from being thrown away

DEVICE_COOKIE = "device_id"
DEVICE_COOKIE_DAYS = 365
KEEP_PLACES = timedelta(days=180)
LINK_LIFETIME = timedelta(days=7)
MAX_ACCOUNTS_TRIED = 30  # wrong passwords for different accounts from one address in 15 minutes. Mobile networks share addresses.


# ── One address, many accounts ──────────────────────────────────────────────
async def accounts_tried(db: AsyncSession, ip: str) -> int:
    since = datetime.now(timezone.utc) - timedelta(minutes=15)
    known, unknown = (await db.execute(
        select(func.count(func.distinct(SecurityEvent.user_id)), func.count().filter(SecurityEvent.user_id.is_(None)))
        .select_from(SecurityEvent)
        .where(SecurityEvent.ip_address == ip, SecurityEvent.event_type == "failed_login", SecurityEvent.created_at > since)
    )).one()
    return known + unknown


async def record_wrong_password(db: AsyncSession, user: User | None, request: Request) -> None:
    """Never stores the name or password that was typed: people often type a password in the wrong field."""
    ip = client_ip(request)
    before = await accounts_tried(db, ip)
    await crud.create_security_event(
        db, user_id=user.id if user else None, event_type="failed_login", severity="warning",
        description="Incorrect password" if user else "Unknown account", ip_address=ip, user_agent=user_agent(request),
    )
    if before < MAX_ACCOUNTS_TRIED <= await accounts_tried(db, ip):
        await crud.create_audit_log(
            db, action="auth.guessing", description="One address tried many accounts and was paused", ip_address=ip,
        )
        # The request ends in an error, and then background tasks do not run.
        task = asyncio.create_task(mailer.send_admin_notice(
            "Someone is guessing passwords", f"The address {ip} tried {MAX_ACCOUNTS_TRIED} accounts in 15 minutes and was paused.",
        ))
        _notices.add(task)
        task.add_done_callback(_notices.discard)
    # get_db rolls back when the caller raises, which would lose the count.
    await db.commit()


# ── A new login ─────────────────────────────────────────────────────────────
def _device_key(request: Request, response: Response, cookie: dict, fingerprint: str) -> str:
    """Fingerprint of a random number this browser keeps. The mobile app has no cookies, so its system counts."""
    if request.headers.get("x-client-type") == "mobile":
        return hash_token(f"app:{fingerprint}")
    value = request.cookies.get(DEVICE_COOKIE, "")
    if not 40 <= len(value) <= 64:
        value = secrets.token_urlsafe(32)
    response.set_cookie(DEVICE_COOKIE, value, max_age=DEVICE_COOKIE_DAYS * 86400, **cookie)
    return hash_token(value)


async def look_at_login(
    db: AsyncSession, user: User, session: UserSession, request: Request, response: Response,
    background: BackgroundTasks, cookie: dict,
) -> None:
    """Fill in place and device of a login that just started, and warn the owner about a new device."""
    now = datetime.now(timezone.utc)
    oldest = now - KEEP_PLACES
    await db.execute(
        update(UserSession).where(UserSession.created_at < oldest, UserSession.location.is_not(None))
        .values(location=None, region=None, location_source=None, accuracy_km=None)
    )
    where = f"{session.browser} on {session.os}"

    place = place_of_ip(session.ip_address or "")
    if place:
        seen = set((await db.execute(
            select(UserSession.region).where(
                UserSession.user_id == user.id, UserSession.id != session.id, UserSession.region.is_not(None),
            ).distinct()
        )).scalars())
        session.location, session.region = place.label, place.region
        session.location_source, session.accuracy_km = place.source, place.accuracy_km
        session.is_new_place = bool(seen) and place.region not in seen
        if session.is_new_place:
            # Mobile networks often appear in another state, so this is only a note.
            await crud.create_security_event(
                db, user_id=user.id, event_type="new_place", description=f"{where}, {place.label}",
                ip_address=session.ip_address, user_agent=session.user_agent,
            )

    key = _device_key(request, response, cookie, session.device_hash)
    devices = {d.device_hash: d for d in (await db.execute(
        select(KnownDevice).where(KnownDevice.user_id == user.id)
    )).scalars()}
    if key in devices:
        devices[key].last_seen_at = now
        return
    device = KnownDevice(user_id=user.id, device_hash=key)
    db.add(device)
    await db.flush()
    if not devices:  # The very first device is the one the account was made on.
        return

    session.is_new_device = True
    event = await crud.create_security_event(
        db, user_id=user.id, event_type="new_device", severity="warning", description=where,
        ip_address=session.ip_address, user_agent=session.user_agent,
    )
    # An unconfirmed address may belong to a stranger, who must not get a link that closes this account.
    if user.email and user.email_verified and mailer.email_is_configured():
        token = jwt.encode(
            {"type": "not_me", "sub": str(user.id), "event": event.id, "device": device.id, "exp": now + LINK_LIFETIME},
            settings.SECRET_KEY, algorithm=settings.JWT_ALGORITHM,
        )
        background.add_task(mailer.send_new_device, user.email, where, session.location, now, token)


# ── "This was not me" ───────────────────────────────────────────────────────
async def close_account_doors(db: AsyncSession, token: str) -> User:
    """Undo what a stranger could have done since that login: sessions, password, linked accounts, second step."""
    refused = HTTPException(status.HTTP_400_BAD_REQUEST, "This link has expired or was already used.")
    try:
        data = decode_token(token)
        if data.get("type") != "not_me":
            raise ValueError("Not this kind of link")
        user_id, event_id, device_id = int(data["sub"]), int(data["event"]), int(data["device"])
    except (KeyError, TypeError, ValueError):
        raise refused from None
    user = await db.get(User, user_id)
    if user is None:
        raise refused
    await two_step.lock(db, user)
    event = await db.get(SecurityEvent, event_id, populate_existing=True)
    if event is None or event.user_id != user_id or (event.metadata_json or {}).get("not_me"):
        raise refused
    event.metadata_json = {"not_me": True}
    event.resolved, event.resolved_at = True, datetime.now(timezone.utc)

    await crud.end_all_sessions(db, user_id)
    await db.execute(delete(KnownDevice).where(KnownDevice.id == device_id, KnownDevice.user_id == user_id))
    await db.execute(delete(SocialAccount).where(SocialAccount.user_id == user_id, SocialAccount.linked_at >= event.created_at))
    # The stranger may know this password, or may have changed it. A new one comes from the reset email.
    user.hashed_password = hash_password(secrets.token_urlsafe(32))
    turned_on = (await db.execute(select(func.count()).select_from(SecurityEvent).where(
        SecurityEvent.user_id == user_id, SecurityEvent.event_type == "two_step_on", SecurityEvent.created_at >= event.created_at,
    ))).scalar_one()
    if turned_on:
        await two_step.turn_off(db, user)
    await db.flush()
    return user
