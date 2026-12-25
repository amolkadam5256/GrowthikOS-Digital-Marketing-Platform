"""Second sign-in step: codes from an authenticator app (RFC 6238) and one-time recovery codes."""

from __future__ import annotations

import base64
import hashlib
import hmac
import re
import secrets
import time
from datetime import datetime, timedelta, timezone
from urllib.parse import quote, urlencode

from cryptography.fernet import Fernet, InvalidToken
from fastapi import HTTPException, Request, status
from sqlalchemy import delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.client import client_ip, user_agent
from app.core.config import get_settings
from app.core.security import hash_token
from app.modules.identity import crud
from app.modules.identity.models import RecoveryCode, SecurityEvent
from app.modules.users.models import User

STEP_SECONDS = 30
RECOVERY_CODES = 10
MAX_WRONG_CODES = 5  # per account in 15 minutes, from all addresses together


def _box() -> Fernet:
    """The secret is encrypted, so a stolen database alone cannot make codes. Changing SECRET_KEY ends every setup."""
    key = hashlib.sha256(b"two-step:" + get_settings().SECRET_KEY.encode()).digest()
    return Fernet(base64.urlsafe_b64encode(key))


def new_secret(user: User) -> tuple[str, str]:
    """(key to type, link for the app). Nothing changes at sign-in until a code confirms it."""
    secret = base64.b32encode(secrets.token_bytes(20)).decode()
    user.mfa_secret = _box().encrypt(secret.encode()).decode()
    name = quote(f"GrowthikOS:{user.email or user.phone}")
    return secret, f"otpauth://totp/{name}?{urlencode({'secret': secret, 'issuer': 'GrowthikOS'})}"


def code_at(secret: str, step: int) -> str:
    digest = hmac.new(base64.b32decode(secret), step.to_bytes(8, "big"), hashlib.sha1).digest()
    start = digest[-1] & 15
    return f"{(int.from_bytes(digest[start:start + 4], 'big') & 0x7FFFFFFF) % 1_000_000:06d}"


def _use_app_code(user: User, code: str) -> bool:
    try:
        secret = _box().decrypt((user.mfa_secret or "").encode()).decode()
    except InvalidToken:
        return False
    now = int(time.time()) // STEP_SECONDS
    for step in (now - 1, now, now + 1):  # Phones are often a few seconds off.
        if step > (user.mfa_last_step or 0) and hmac.compare_digest(code_at(secret, step), code):
            user.mfa_last_step = step  # Each code works once.
            return True
    return False


async def _use_recovery_code(db: AsyncSession, user: User, code: str) -> bool:
    found = (await db.execute(select(RecoveryCode).where(
        RecoveryCode.user_id == user.id, RecoveryCode.code_hash == hash_token(code), RecoveryCode.is_used.is_(False),
    ))).scalars().first()
    if found is None:
        return False
    found.is_used, found.used_at = True, datetime.now(timezone.utc)
    return True


async def lock(db: AsyncSession, user: User) -> None:
    """Fresh values, one request at a time, so a code or a guess cannot be used twice at the same moment."""
    await db.flush()
    await db.execute(select(User).where(User.id == user.id).with_for_update().execution_options(populate_existing=True))


async def require_code(db: AsyncSession, user: User, code: str, request: Request) -> None:
    """Accept a code or raise. Call ``lock`` first. The code is only spent when the whole request succeeds."""
    since = datetime.now(timezone.utc) - timedelta(minutes=15)
    wrong = (await db.execute(select(func.count()).select_from(SecurityEvent).where(
        SecurityEvent.user_id == user.id, SecurityEvent.event_type == "failed_code", SecurityEvent.created_at > since,
    ))).scalar_one()
    if wrong >= MAX_WRONG_CODES:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, {
            "code": "mfa_wrong", "message": "Too many wrong codes. Wait 15 minutes and try again.",
        })
    text = re.sub(r"[\s-]", "", code).lower()
    ok = _use_app_code(user, text) if re.fullmatch(r"[0-9]{6}", text) else await _use_recovery_code(db, user, text)
    if ok:
        await db.flush()
        return
    await crud.create_security_event(
        db, user_id=user.id, event_type="failed_code", severity="warning", description="Wrong sign-in code",
        ip_address=client_ip(request), user_agent=user_agent(request),
    )
    await db.commit()  # The refusal would roll the count back.
    raise HTTPException(status.HTTP_400_BAD_REQUEST, {"code": "mfa_wrong", "message": "This code is not correct or was already used."})


async def new_recovery_codes(db: AsyncSession, user: User) -> list[str]:
    """Replace all recovery codes. They are shown once; only fingerprints are stored."""
    await db.execute(delete(RecoveryCode).where(RecoveryCode.user_id == user.id))
    codes = [base64.b32encode(secrets.token_bytes(10)).decode().lower()[:12] for _ in range(RECOVERY_CODES)]
    db.add_all(RecoveryCode(user_id=user.id, code_hash=hash_token(code), is_used=False) for code in codes)
    await db.flush()
    return ["-".join((code[:4], code[4:8], code[8:])) for code in codes]


async def turn_off(db: AsyncSession, user: User) -> None:
    user.mfa_enabled, user.mfa_type, user.mfa_secret = False, None, None
    await db.execute(delete(RecoveryCode).where(RecoveryCode.user_id == user.id))
    await db.flush()
