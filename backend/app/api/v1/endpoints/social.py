"""Social login routes: start at the provider, come back, link and unlink."""

from __future__ import annotations

import hmac
import secrets
from datetime import datetime, timedelta, timezone

from email_validator import EmailNotValidError, validate_email
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request, Response, status
from fastapi.responses import RedirectResponse
from jose import jwt
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.endpoints.auth import cookie_options, start_login
from app.core import mailer
from app.core.client import client_ip, device_fingerprint, normalize_email
from app.core.config import get_settings
from app.core.dependencies import get_current_active_user, get_current_session
from app.core.security import decode_token
from app.database import get_db
from app.integrations import social_login
from app.integrations.social_login import PROVIDERS, SocialError, SocialProfile
from app.modules.identity import crud
from app.modules.identity.models import UserSession
from app.modules.identity.schemas import ContinueLogin, LoginResponse, SocialAccountResponse
from app.modules.users.models import User

router = APIRouter()
settings = get_settings()

FLOW_COOKIE, WAITING_COOKIE = "social_flow", "social_waiting"
FLOW_TIME = timedelta(minutes=10)


def _seal(kind: str, **data) -> str:
    return jwt.encode(
        {**data, "type": kind, "exp": datetime.now(timezone.utc) + FLOW_TIME}, settings.SECRET_KEY, algorithm=settings.JWT_ALGORITHM,
    )


def _open(kind: str, value: str | None) -> dict:
    try:
        data = decode_token(value or "")
    except ValueError:
        return {}
    return data if data.get("type") == kind else {}


class Refused(Exception):
    """Why a social login stops. The page shows its own text for each code."""


def _back(path: str, code: str | None = None, provider: str = "") -> RedirectResponse:
    """Return to one of our own pages. Only fixed codes travel in the address, never text somebody could write."""
    base = (settings.FRONTEND_URL or "http://localhost:3000").rstrip("/")
    response = RedirectResponse(f"{base}{path}" + (f"#social={code}&provider={provider}" if code else ""), status.HTTP_303_SEE_OTHER)
    response.delete_cookie(FLOW_COOKIE, **cookie_options())
    return response


def _provider(provider: str) -> str:
    if provider not in social_login.enabled_providers():
        raise HTTPException(status.HTTP_404_NOT_FOUND, "This sign-in option is not set up yet.")
    return provider


def _begin(provider: str, request: Request, link_session: int | None) -> tuple[str, str]:
    state, verifier = secrets.token_urlsafe(32), secrets.token_urlsafe(48)
    sealed = _seal(
        FLOW_COOKIE, provider=provider, state=state, verifier=verifier, link=link_session, device=device_fingerprint(request),
    )
    return social_login.authorize_url(provider, state, verifier), sealed


@router.get("/providers")
async def providers() -> list[dict[str, str]]:
    return [{"slug": slug, "name": PROVIDERS[slug].name} for slug in social_login.enabled_providers()]


@router.get("/{provider}/start")
async def start(provider: str, request: Request):
    url, sealed = _begin(_provider(provider), request, None)
    response = RedirectResponse(url, status.HTTP_303_SEE_OTHER)
    response.set_cookie(FLOW_COOKIE, sealed, max_age=int(FLOW_TIME.total_seconds()), **cookie_options())
    return response


@router.post("/{provider}/link")
async def link(provider: str, request: Request, response: Response, session: UserSession = Depends(get_current_session)):
    """Begin adding a provider to the signed-in account. The page then opens ``url``."""
    url, sealed = _begin(_provider(provider), request, session.id)
    response.set_cookie(FLOW_COOKIE, sealed, max_age=int(FLOW_TIME.total_seconds()), **cookie_options())
    return {"url": url}


def _valid_email(value: str | None) -> str | None:
    try:
        return normalize_email(validate_email(value or "", check_deliverability=False).normalized)
    except EmailNotValidError:
        return None


async def _account_for(db: AsyncSession, profile: SocialProfile, request: Request, background: BackgroundTasks) -> User:
    """The account that belongs to this provider login, created when it is new."""
    known = await crud.get_social_account_by_provider(db, profile.provider, profile.id)
    if known:
        known.last_used_at = datetime.now(timezone.utc)
        return await db.get(User, known.user_id)

    name, email = PROVIDERS[profile.provider].name, _valid_email(profile.email)
    if email is None:
        raise Refused("no_email")
    user = await crud.get_user_by_email(db, email)
    if user and not (profile.email_verified and user.email_verified):
        # Without proof on both sides, one person could walk into another's account.
        raise Refused("exists")
    if user is None:
        user = await crud.create_user(db, email=email, password=None, name=profile.name[:255] or email.split("@")[0])
        user.email_verified = profile.email_verified
        await crud.create_organization(db, name=f"{user.name}'s Workspace"[:255], creator_id=user.id)
        await crud.create_audit_log(
            db, user_id=user.id, action="auth.signup", description=f"Account created with {name}", ip_address=client_ip(request),
        )
        background.add_task(mailer.send_admin_notice, "New customer", f"{user.name} ({email}) made an account with {name}.")
        if user.email_verified and mailer.email_is_configured():
            background.add_task(mailer.send_welcome, email, user.name)
    await crud.link_social_account(db, user.id, profile.provider, profile.id, email=email)
    return user


async def _finish_link(db: AsyncSession, profile: SocialProfile, session_id: int, request: Request) -> RedirectResponse:
    name = PROVIDERS[profile.provider].name
    session = await db.get(UserSession, session_id)
    # The same browser must still be signed in to the account that asked for this.
    if session is None or not session.is_active or _open("access", request.cookies.get("access_token")).get("sid") != session.id:
        return _back("/login", "signed_out", profile.provider)
    known = await crud.get_social_account_by_provider(db, profile.provider, profile.id)
    if known and known.user_id != session.user_id:
        return _back("/settings/profile", "taken", profile.provider)
    if not known:
        await crud.unlink_social_account(db, session.user_id, profile.provider)
        await crud.link_social_account(db, session.user_id, profile.provider, profile.id, email=profile.email)
        await crud.create_audit_log(
            db, user_id=session.user_id, action="social.linked", description=f"Connected {name}", ip_address=client_ip(request),
        )
    return _back("/settings/profile", "connected", profile.provider)


@router.get("/{provider}/callback")
async def callback(
    provider: str, request: Request, background: BackgroundTasks,
    code: str | None = None, state: str | None = None, db: AsyncSession = Depends(get_db),
):
    flow = _open(FLOW_COOKIE, request.cookies.get(FLOW_COOKIE))
    home = "/settings/profile" if flow.get("link") else "/login"
    if provider not in social_login.enabled_providers():
        return _back("/login", "failed")
    if not code or not state:
        return _back(home, "cancelled", provider)
    if (
        flow.get("provider") != provider or flow.get("device") != device_fingerprint(request)
        or not hmac.compare_digest(str(flow.get("state", "")).encode(), state.encode())
    ):
        return _back("/login", "old", provider)
    try:
        profile = await social_login.fetch_profile(provider, code, flow["verifier"])
        if flow.get("link"):
            return await _finish_link(db, profile, int(flow["link"]), request)
        user = await _account_for(db, profile, request, background)
    except Refused as exc:
        return _back(home, str(exc), provider)
    except SocialError:
        return _back(home, "failed", provider)
    except IntegrityError:
        await db.rollback()
        return _back(home, "old", provider)

    response = _back("/dashboard")
    try:
        await start_login(db, user, request, response, background, remember=True)
    except HTTPException as exc:
        reason = exc.detail.get("code") if isinstance(exc.detail, dict) else None
        if reason in ("device_limit", "mfa_required"):
            await db.commit()  # Keep a new account or link while the person decides.
            response = _back("/login", reason, provider)
            sealed = _seal(WAITING_COOKIE, user=user.id, device=device_fingerprint(request))
            response.set_cookie(WAITING_COOKIE, sealed, max_age=int(FLOW_TIME.total_seconds()), **cookie_options())
            return response
        return _back("/login", "suspended", provider)
    return response


@router.post("/continue", response_model=LoginResponse)
async def continue_login(
    body: ContinueLogin, request: Request, response: Response, background: BackgroundTasks, db: AsyncSession = Depends(get_db),
):
    """Finish a social login with the sign-in code, or after agreeing to sign out the other devices."""
    waiting = _open(WAITING_COOKIE, request.cookies.get(WAITING_COOKIE))
    user = await db.get(User, waiting["user"]) if waiting.get("device") == device_fingerprint(request) else None
    if user is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "This took too long. Please sign in again.")
    response.delete_cookie(WAITING_COOKIE, **cookie_options())
    return await start_login(
        db, user, request, response, background, remember=True, sign_out_others=body.sign_out_others, code=body.code,
    )


@router.get("/accounts", response_model=list[SocialAccountResponse])
async def list_social_accounts(user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db)):
    return [SocialAccountResponse.model_validate(a) for a in await crud.get_social_accounts(db, user.id)]


@router.delete("/{provider}")
async def unlink_social(
    provider: str, request: Request, user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db),
):
    accounts = await crud.get_social_accounts(db, user.id)
    if provider not in {a.provider for a in accounts}:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "This account is not connected.")
    if not user.has_password and len(accounts) == 1:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Set a password first, or you could not sign in any more.")
    await crud.unlink_social_account(db, user.id, provider)
    await crud.create_audit_log(
        db, user_id=user.id, action="social.unlinked", description=f"Disconnected {provider}", ip_address=client_ip(request),
    )
    return {"message": "Disconnected."}
