"""Sign up, sign in, renew, sign out, passwords and email confirmation."""

from __future__ import annotations

import secrets
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, BackgroundTasks, Body, Cookie, Depends, HTTPException, Request, Response, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core import mailer
from app.core.client import client_ip, device_fingerprint, normalize_email, normalize_phone, parse_device, user_agent
from app.core.config import get_settings
from app.core.dependencies import end_session, get_current_active_user, get_current_session, report_stolen_login
from app.core.security import check_password, create_access_token, create_refresh_token, decode_token, hash_token
from app.database import get_db
from app.modules.billing.entitlements import lock_user, user_limits
from app.modules.identity import crud, login_watch, two_step
from app.modules.identity.models import UserSession
from app.modules.identity.schemas import (
    ChangePasswordRequest,
    CodeRequest,
    ForgotPasswordRequest,
    LoginRequest,
    LoginResponse,
    MFASetupRequest,
    MFASetupResponse,
    MFAStatusResponse,
    PasswordStrengthResponse,
    RefreshRequest,
    RecoveryCodesResponse,
    RegisterRequest,
    RegisterResponse,
    ResendVerificationRequest,
    ResetPasswordRequest,
    UserProfileResponse,
    VerifyEmailRequest,
)
from app.modules.users.models import User
from app.utils.helpers import is_past

router = APIRouter()
settings = get_settings()

EMAIL_UNAVAILABLE = "Email is not set up on this server yet. Please contact support."
EMAIL_COOLDOWN = timedelta(seconds=60)
RESET_LIFETIME = timedelta(hours=1)
VERIFY_LIFETIME = timedelta(hours=24)
SHORT_LOGIN = timedelta(days=1)
# Two tabs can renew at the same moment with the same cookie.
RENEW_OVERLAP = timedelta(seconds=30)
MAX_WRONG_HERE = 5  # wrong passwords per account from one address in 15 minutes
MAX_WRONG_EVERYWHERE = 50  # and from all addresses together
MAX_SESSIONS = 20


# ── Cookies ─────────────────────────────────────────────────────────────────
def cookie_options() -> dict:
    return {"httponly": True, "secure": not settings.is_development, "samesite": "lax", "path": "/"}


def _set_auth_cookies(response: Response, access_token: str, refresh_token: str | None, remember: bool) -> None:
    response.set_cookie(
        "access_token", access_token, max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60, **cookie_options(),
    )
    if refresh_token:
        lifetime = _login_lifetime(remember)
        response.set_cookie("refresh_token", refresh_token, max_age=int(lifetime.total_seconds()), **cookie_options())


def _clear_auth_cookies(response: Response) -> None:
    response.delete_cookie("access_token", **cookie_options())
    response.delete_cookie("refresh_token", **cookie_options())


def _login_lifetime(remember: bool) -> timedelta:
    return timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS) if remember else SHORT_LOGIN


def _is_app(request: Request) -> bool:
    """The mobile app keeps tokens in the phone's secure storage; web pages never see them."""
    return request.headers.get("x-client-type") == "mobile"


# ── Starting a login ────────────────────────────────────────────────────────
async def _session_of_cookie(db: AsyncSession, request: Request) -> int | None:
    """Session this browser already holds, so signing in again replaces it."""
    try:
        return int(decode_token(request.cookies.get("refresh_token", "")).get("sid"))
    except (TypeError, ValueError):
        return None


async def start_login(
    db: AsyncSession, user: User, request: Request, response: Response, background: BackgroundTasks,
    *, remember: bool = False, sign_out_others: bool = False, code: str = "",
) -> LoginResponse:
    """Open a session if the second step and the plan allow it, and hand out the tokens."""
    # One login at a time per account, or two could both take the last free device or use one code twice.
    await two_step.lock(db, user)
    if not user.is_active or user.status == "suspended":
        raise HTTPException(status.HTTP_403_FORBIDDEN, "This account is suspended. Please contact support.")
    if user.mfa_enabled:
        if not code:
            raise HTTPException(status.HTTP_401_UNAUTHORIZED, {
                "code": "mfa_required", "message": "Enter the code from your authenticator app.",
            })
        await two_step.require_code(db, user, code, request)

    fingerprint = device_fingerprint(request)
    own = await _session_of_cookie(db, request)
    active = await crud.get_live_sessions(db, user.id)
    for session in active:
        if session.id == own and session.device_hash == fingerprint:
            await end_session(db, session.id)
            active = [s for s in active if s.id != own]  # Only a login that really ended is free again.

    limits = await user_limits(db, user.id)
    allowed = MAX_SESSIONS if user.is_superuser else limits.devices
    if len(active) >= allowed:
        if not sign_out_others:
            where = ", ".join(sorted({f"{s.browser or 'Unknown'} on {s.os or 'unknown'}" for s in active}))
            places = "1 device" if allowed == 1 else f"{allowed} devices"
            raise HTTPException(status.HTTP_409_CONFLICT, {
                "code": "device_limit",
                "message": f"Your {limits.plan} plan allows {places} at a time. You are signed in on: {where}.",
            })
        for session in active:
            await end_session(db, session.id)

    ua = user_agent(request)
    device, browser, os_name = parse_device(ua)
    expires = datetime.now(timezone.utc) + _login_lifetime(remember)
    session = await crud.create_session(
        db, user.id, secrets.token_urlsafe(32), expires, device_type=device, browser=browser, os_name=os_name,
        ip_address=client_ip(request), user_agent=ua, device_hash=fingerprint, remember=remember,
    )
    await login_watch.look_at_login(db, user, session, request, response, background, cookie_options())
    access = create_access_token(user.id, session.id)
    refresh = create_refresh_token(user.id, session.id, expires)
    await crud.store_refresh_token(
        db, user.id, hash_token(refresh), expires, session_id=session.id,
        device_info=f"{browser} on {os_name}", ip_address=client_ip(request),
    )
    await crud.record_login(db, user, ip_address=client_ip(request))
    await crud.create_audit_log(
        db, user_id=user.id, action="auth.login", description=f"Signed in with {browser} on {os_name}",
        ip_address=client_ip(request), user_agent=ua,
    )
    result = LoginResponse(user=UserProfileResponse.model_validate(user))
    if _is_app(request):
        result.access_token, result.refresh_token = access, refresh
    else:
        _set_auth_cookies(response, access, refresh, remember)
    return result


async def find_user(db: AsyncSession, name: str) -> User | None:
    """Account for an email address or a mobile number."""
    if "@" in name:
        return await crud.get_user_by_email(db, normalize_email(name))
    phone = normalize_phone(name)
    return await crud.get_user_by_phone(db, phone) if phone else None


async def _authenticate(db: AsyncSession, name: str, password: str, request: Request, error: str) -> User:
    """Check a password. Every refusal looks the same, so nobody learns which accounts exist."""
    user = await find_user(db, name)
    correct = await check_password(password, user.hashed_password if user else None)
    refused = HTTPException(status.HTTP_401_UNAUTHORIZED, f"{error} After several wrong tries, wait 15 minutes or reset your password.")
    if await login_watch.accounts_tried(db, client_ip(request)) >= login_watch.MAX_ACCOUNTS_TRIED:
        raise refused
    if user is None:
        await login_watch.record_wrong_password(db, None, request)
        raise refused
    # One guess at a time, so guesses sent at the same moment all count.
    await db.execute(select(User).where(User.id == user.id).with_for_update().execution_options(populate_existing=True))
    here, everywhere = await crud.count_failed_logins(db, user, client_ip(request))
    if here >= MAX_WRONG_HERE or everywhere >= MAX_WRONG_EVERYWHERE:
        raise refused
    if not correct:
        await login_watch.record_wrong_password(db, user, request)
        raise refused
    return user


# ── One-time links ──────────────────────────────────────────────────────────
def _stored(token: str) -> str:
    """Only a fingerprint is saved: a stolen database must not contain working links."""
    return f"{token.split('.', 1)[0]}.{hash_token(token)}"


def _issue_token(user: User, purpose: str, lifetime: timedelta) -> str | None:
    """Store a new one-time token, or return None if one was sent moments ago.

    The pause stops anyone from flooding a person's inbox through this server.
    The purpose is part of the token, so a confirmation link cannot reset a password.
    """
    expires = user.verification_token_expires
    if (user.verification_token or "").startswith(f"{purpose}.") and expires is not None:
        if not is_past(expires - lifetime + EMAIL_COOLDOWN):
            return None
    token = f"{purpose}.{secrets.token_urlsafe(32)}"
    user.verification_token = _stored(token)
    user.verification_token_expires = datetime.now(timezone.utc) + lifetime
    return token


async def _user_for_token(db: AsyncSession, token: str, purpose: str, error: str) -> User:
    if not token.startswith(f"{purpose}."):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, error)
    result = await db.execute(select(User).where(User.verification_token == _stored(token)))
    user = result.scalars().first()
    if user is None or user.verification_token_expires is None or is_past(user.verification_token_expires):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, error)
    return user


# ── Registration ────────────────────────────────────────────────────────────
@router.post("/signup", response_model=RegisterResponse, status_code=status.HTTP_201_CREATED)
async def signup(body: RegisterRequest, request: Request, background: BackgroundTasks, db: AsyncSession = Depends(get_db)):
    """Create an account with an email address, a mobile number, or both."""
    if body.email and await crud.get_user_by_email(db, body.email):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "A user with this email already exists.")
    if body.phone and await crud.get_user_by_phone(db, body.phone):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "A user with this mobile number already exists.")
    try:
        user = await crud.create_user(
            db, email=body.email, password=body.password, name=body.name, phone=body.phone, account_type=body.account_type,
        )
    except IntegrityError:  # The same person pressed twice.
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "This account already exists.") from None

    await crud.create_organization(db, name=body.org_name or f"{body.name}'s Workspace", creator_id=user.id)
    await crud.create_audit_log(
        db, user_id=user.id, action="auth.signup", description=f"New {body.account_type} account created",
        ip_address=client_ip(request), user_agent=user_agent(request),
    )
    result = RegisterResponse(id=user.id, email=user.email, name=user.name, message="Account created.")
    background.add_task(mailer.send_admin_notice, "New customer", f"{body.name} ({body.email or body.phone}) made an account.")
    if not user.email or not mailer.email_is_configured():
        return result
    token = _issue_token(user, "verify", VERIFY_LIFETIME)
    # Save first: the email must never go out for an account that was not stored.
    await db.commit()
    background.add_task(mailer.send_verification, result.email, token)
    result.message = "Account created. Please verify your email."
    return result


# ── Login ───────────────────────────────────────────────────────────────────
@router.post("/login")
async def login(
    response: Response, request: Request, background: BackgroundTasks,
    form_data: OAuth2PasswordRequestForm = Depends(), db: AsyncSession = Depends(get_db),
):
    """Standard form login. The username is an email address or a mobile number."""
    user = await _authenticate(db, form_data.username, form_data.password, request, "Wrong email, mobile number or password.")
    return await start_login(db, user, request, response, background)


@router.post("/login/json", response_model=LoginResponse)
async def login_json(
    body: LoginRequest, response: Response, request: Request, background: BackgroundTasks, db: AsyncSession = Depends(get_db),
):
    """Sign in with an email address or a mobile number."""
    name = body.identifier or body.email or body.phone or ""
    user = await _authenticate(db, name, body.password, request, "Wrong email, mobile number or password.")
    return await start_login(
        db, user, request, response, background,
        remember=body.remember_me, sign_out_others=body.sign_out_others, code=body.code,
    )


# ── Token Refresh ───────────────────────────────────────────────────────────
@router.post("/refresh")
async def refresh_token(
    response: Response,
    request: Request,
    body: RefreshRequest | None = None,
    cookie_token: str | None = Cookie(default=None, alias="refresh_token"),
    db: AsyncSession = Depends(get_db),
):
    """Swap a refresh token for a new pair. Each one works once."""
    refused = HTTPException(status.HTTP_401_UNAUTHORIZED, "Please sign in again.")
    token = body.refresh_token if body else cookie_token
    if not token:
        raise refused
    try:
        payload = decode_token(token)
        if payload.get("type") != "refresh":
            raise ValueError("Not a refresh token")
        await lock_user(db, int(payload["sub"]))  # Before the token, in the same order as a new login.
    except (KeyError, TypeError, ValueError):
        raise refused from None

    record = await crud.lock_refresh_token(db, hash_token(token))
    session = await db.get(UserSession, record.session_id) if record and record.session_id else None
    if session is None or not session.is_active or is_past(session.expires_at):
        raise refused
    if session.device_hash != device_fingerprint(request):
        await report_stolen_login(db, session, request, "A login was renewed from a different browser or device, so it was closed.")
        raise refused
    user = await db.get(User, session.user_id)
    if user is None or not user.is_active or user.status == "suspended":
        raise refused

    if record.is_revoked:
        if record.revoked_at is None or is_past(record.revoked_at + RENEW_OVERLAP):
            # Used twice: somebody has a copy, and we cannot tell who is who.
            await report_stolen_login(db, session, request, "An old login key was used again, so the login was closed.")
            raise refused
        if body:
            raise refused
        # Another tab renewed a moment ago and its cookie is already in the browser.
        _set_auth_cookies(response, create_access_token(user.id, session.id), None, session.remember)
        return {"message": "Login renewed."}

    if not user.is_superuser:
        # After a downgrade only the newest logins that fit the plan go on.
        allowed = (await user_limits(db, user.id)).devices
        newest = sorted((s.id for s in await crud.get_live_sessions(db, user.id)), reverse=True)[:allowed]
        if session.id not in newest:
            await end_session(db, session.id)
            await db.commit()  # The refusal that follows would roll this back.
            raise refused

    record.is_revoked = True
    record.revoked_at = datetime.now(timezone.utc)
    expires = datetime.now(timezone.utc) + _login_lifetime(session.remember)
    session.expires_at = expires
    access = create_access_token(user.id, session.id)
    fresh = create_refresh_token(user.id, session.id, expires)
    await crud.store_refresh_token(
        db, user.id, hash_token(fresh), expires, session_id=session.id, ip_address=client_ip(request),
    )
    if body:  # The app sent its own token, so it gets the new one back.
        return {"access_token": access, "refresh_token": fresh, "token_type": "bearer"}
    _set_auth_cookies(response, access, fresh, session.remember)
    return {"message": "Login renewed."}


# ── Logout ──────────────────────────────────────────────────────────────────
@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(
    response: Response, request: Request, cookie_token: str | None = Cookie(default=None, alias="refresh_token"),
    body: RefreshRequest | None = None, db: AsyncSession = Depends(get_db),
):
    """End this login. Its access token stops working too."""
    token = body.refresh_token if body else cookie_token
    record = await crud.lock_refresh_token(db, hash_token(token)) if token else None
    if record and record.session_id:
        await end_session(db, record.session_id)
    _clear_auth_cookies(response)


@router.post("/logout-all", status_code=status.HTTP_204_NO_CONTENT)
async def logout_all_devices(
    response: Response, request: Request, user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db),
):
    """Sign out everywhere."""
    await crud.end_all_sessions(db, user.id)
    await crud.create_audit_log(
        db, user_id=user.id, action="auth.logout_all", description="Signed out on all devices", ip_address=client_ip(request),
    )
    _clear_auth_cookies(response)


# ── Password Management ─────────────────────────────────────────────────────
@router.post("/forgot-password")
async def forgot_password(body: ForgotPasswordRequest, request: Request, background: BackgroundTasks, db: AsyncSession = Depends(get_db)):
    """Email a password reset link. The answer never reveals whether the account exists."""
    if not mailer.email_is_configured():
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, EMAIL_UNAVAILABLE)
    user = await crud.get_user_by_email(db, body.email)
    if user and user.is_active and (token := _issue_token(user, "reset", RESET_LIFETIME)):
        email = user.email
        await crud.create_audit_log(
            db, user_id=user.id, action="auth.forgot_password", description="Password reset requested",
            ip_address=client_ip(request),
        )
        await db.commit()
        background.add_task(mailer.send_password_reset, email, token)
    return {"message": "If the email exists, a reset link has been sent."}


@router.post("/reset-password")
async def reset_password(body: ResetPasswordRequest, request: Request, db: AsyncSession = Depends(get_db)):
    """Set a new password with the one-time token from the email. Signs out every device."""
    user = await _user_for_token(db, body.token, "reset", "Invalid or expired reset token")
    await crud.update_password(db, user, body.new_password)
    user.verification_token = None
    user.verification_token_expires = None
    if not user.email_verified:
        # Until now anybody could have opened this account with this address. Their other ways in must not survive.
        await crud.unlink_all_social_accounts(db, user.id)
    # The link was delivered to this address, so it is confirmed too.
    user.email_verified = True
    await crud.end_all_sessions(db, user.id)
    await crud.create_audit_log(
        db, user_id=user.id, action="auth.reset_password", description="Password was reset", ip_address=client_ip(request),
    )
    return {"message": "Password has been reset successfully."}


@router.post("/change-password")
async def change_password(
    body: ChangePasswordRequest,
    request: Request,
    user: User = Depends(get_current_active_user),
    session: UserSession = Depends(get_current_session),
    db: AsyncSession = Depends(get_db),
):
    """Change the password, or set the first one after signing up with Google and others."""
    if user.has_password and not await check_password(body.current_password, user.hashed_password):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Current password is incorrect")
    if await crud.password_was_used(db, user, body.new_password):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Password was used recently. Choose a different one.")

    await crud.update_password(db, user, body.new_password)
    # Whoever knew the old password is signed out; this device stays.
    await crud.end_all_sessions(db, user.id, keep=session.id)
    await crud.create_audit_log(
        db, user_id=user.id, action="auth.change_password", description="Password changed", ip_address=client_ip(request),
    )
    await crud.create_security_event(
        db, user_id=user.id, event_type="password_changed", severity="info", ip_address=client_ip(request),
    )
    return {"message": "Password changed. Other devices were signed out."}


@router.post("/password-strength")
async def check_password_strength(password: str = Body(..., embed=True, max_length=200)):
    """Check password strength. The password is sent in the body so it never lands in logs."""
    checks = [
        (len(password) >= 8, "Use at least 8 characters"),
        (any(c.isupper() for c in password), "Add uppercase letters"),
        (any(c.islower() for c in password), "Add lowercase letters"),
        (any(c.isdigit() for c in password), "Add numbers"),
        (any(not c.isalnum() for c in password), "Add special characters"),
    ]
    score = min(sum(ok for ok, _ in checks), 4)
    labels = ["weak", "weak", "fair", "good", "strong"]
    return PasswordStrengthResponse(score=score, label=labels[score], suggestions=[tip for ok, tip in checks if not ok])


# ── Two-step sign-in ────────────────────────────────────────────────────────
async def _two_step_user(db: AsyncSession, user: User, *, on: bool) -> None:
    await two_step.lock(db, user)
    if bool(user.mfa_enabled) is not on:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, f"Two-step sign-in is {'off' if on else 'already on'}.")


async def _note_two_step(db: AsyncSession, user: User, request: Request, event: str, severity: str, text: str) -> None:
    ip = client_ip(request)
    await crud.create_security_event(db, user_id=user.id, event_type=event, severity=severity, description=text, ip_address=ip)
    await crud.create_audit_log(db, user_id=user.id, action=f"mfa.{event}", description=text, ip_address=ip)


@router.post("/mfa/setup", response_model=MFASetupResponse)
async def setup_mfa(body: MFASetupRequest, user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db)):
    """A new key for the authenticator app. Asks for the password, so an open laptop is not enough."""
    if user.has_password and not await check_password(body.password, user.hashed_password):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "The password is not correct.")
    await _two_step_user(db, user, on=False)
    secret, uri = two_step.new_secret(user)
    return MFASetupResponse(secret=secret, uri=uri)


@router.post("/mfa/confirm", response_model=RecoveryCodesResponse)
async def confirm_mfa(
    body: CodeRequest, request: Request, user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db),
):
    """Turn it on with a first code. The answer holds the recovery codes, shown only this once."""
    await _two_step_user(db, user, on=False)
    await two_step.require_code(db, user, body.code, request)
    user.mfa_enabled, user.mfa_type = True, "totp"
    await _note_two_step(db, user, request, "two_step_on", "info", "Two-step sign-in turned on")
    return RecoveryCodesResponse(codes=await two_step.new_recovery_codes(db, user))


@router.post("/mfa/disable")
async def disable_mfa(
    body: CodeRequest, request: Request, user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db),
):
    await _two_step_user(db, user, on=True)
    await two_step.require_code(db, user, body.code, request)
    await two_step.turn_off(db, user)
    await _note_two_step(db, user, request, "two_step_off", "warning", "Two-step sign-in turned off")
    return {"message": "Two-step sign-in is off."}


@router.post("/mfa/recovery-codes", response_model=RecoveryCodesResponse)
async def renew_recovery_codes(
    body: CodeRequest, request: Request, user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db),
):
    """Ten new codes. The old ones stop working."""
    await _two_step_user(db, user, on=True)
    await two_step.require_code(db, user, body.code, request)
    await _note_two_step(db, user, request, "recovery_codes_new", "info", "New recovery codes made")
    return RecoveryCodesResponse(codes=await two_step.new_recovery_codes(db, user))


@router.get("/mfa/status")
async def mfa_status(user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db)):
    remaining = await crud.get_recovery_codes_remaining(db, user.id)
    return MFAStatusResponse(enabled=user.mfa_enabled, method=user.mfa_type, recovery_codes_remaining=remaining)


# ── Email Verification ──────────────────────────────────────────────────────
@router.post("/verify-email")
async def verify_email(
    body: VerifyEmailRequest, request: Request, background: BackgroundTasks, access_token: str | None = Cookie(default=None), db: AsyncSession = Depends(get_db),
):
    """Confirm an address with the token from the email, plus proof that the same person made the account.

    Without the proof, a stranger could sign up with your address and wait for you to press the link.
    """
    user = await _user_for_token(db, body.token, "verify", "Invalid or expired verification token")
    if body.password:
        await _authenticate(db, user.email, body.password, request, "Wrong password.")
    else:
        try:
            session = await get_current_session(request, access_token, db)
        except HTTPException:
            session = None
        if session is None or session.user_id != user.id:
            raise HTTPException(status.HTTP_403_FORBIDDEN, {
                "code": "password_needed", "message": "Enter the password of this account to confirm the address.",
            })
    user.email_verified = True
    user.verification_token = None
    user.verification_token_expires = None
    background.add_task(mailer.send_welcome, user.email, user.name or "")
    return {"message": "Email verified successfully"}


@router.post("/verify-email/resend")
async def resend_verification(body: ResendVerificationRequest, background: BackgroundTasks, db: AsyncSession = Depends(get_db)):
    """Send the confirmation email again."""
    if not mailer.email_is_configured():
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, EMAIL_UNAVAILABLE)
    user = await crud.get_user_by_email(db, body.email)
    if user and user.is_active and not user.email_verified and (token := _issue_token(user, "verify", VERIFY_LIFETIME)):
        email = user.email
        await db.commit()
        background.add_task(mailer.send_verification, email, token)
    return {"message": "If the email exists, a verification link has been sent."}
