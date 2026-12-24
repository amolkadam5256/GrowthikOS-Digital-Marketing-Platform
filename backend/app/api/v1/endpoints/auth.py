"""Phase 5 – Authentication API endpoints.

Covers: email/password login, registration, social auth,
MFA, magic link, OTP, password reset, token refresh, logout.
"""

from __future__ import annotations

import hashlib
import secrets
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, BackgroundTasks, Body, Cookie, Depends, HTTPException, Request, Response, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core import mailer
from app.core.config import get_settings
from app.core.dependencies import get_current_user
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    verify_password,
)
from app.database import get_db
from app.modules.identity import crud
from app.modules.identity.schemas import (
    ChangePasswordRequest,
    ForgotPasswordRequest,
    LoginRequest,
    MagicLinkRequest,
    MagicLinkVerify,
    MFAStatusResponse,
    MFAVerifyRequest,
    OTPRequest,
    OTPVerify,
    PasswordStrengthResponse,
    RecoveryCodesResponse,
    RefreshRequest,
    RegisterRequest,
    RegisterResponse,
    ResetPasswordRequest,
    SocialAccountResponse,
    SocialLinkRequest,
    TokenResponse,
    UserProfileResponse,
    VerifyEmailRequest,
    ResendVerificationRequest,
)
from app.modules.users.models import User
from app.utils.helpers import is_past

router = APIRouter()
settings = get_settings()

EMAIL_UNAVAILABLE = "Email is not set up on this server yet. Please contact support."
EMAIL_COOLDOWN = timedelta(seconds=60)
RESET_LIFETIME = timedelta(hours=1)
VERIFY_LIFETIME = timedelta(hours=24)
MFA_UNAVAILABLE = "Two-factor authentication is not available yet."


# ── Helpers ─────────────────────────────────────────────────────────────────
def _set_auth_cookies(response: Response, access_token: str, refresh_token: str) -> None:
    secure = settings.ENVIRONMENT == "production"
    cookie_kwargs = {"httponly": True, "secure": secure, "samesite": "lax", "path": "/"}
    response.set_cookie(
        "access_token", access_token,
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60, **cookie_kwargs,
    )
    response.set_cookie(
        "refresh_token", refresh_token,
        max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60, **cookie_kwargs,
    )


def _clear_auth_cookies(response: Response) -> None:
    cookie_kwargs = {
        "httponly": True, "secure": settings.ENVIRONMENT == "production",
        "samesite": "lax", "path": "/",
    }
    response.delete_cookie("access_token", **cookie_kwargs)
    response.delete_cookie("refresh_token", **cookie_kwargs)


def _get_ip(request: Request) -> str:
    return request.headers.get("x-forwarded-for", request.client.host if request.client else "unknown")


def _get_ua(request: Request) -> str:
    return request.headers.get("user-agent", "")


def _parse_device(ua: str) -> tuple[str | None, str | None, str | None]:
    """Simple device/browser/os detection from user-agent."""
    device_type = "desktop"
    if "mobile" in ua.lower() or "android" in ua.lower():
        device_type = "mobile"
    elif "tablet" in ua.lower() or "ipad" in ua.lower():
        device_type = "tablet"

    browser = None
    if "Chrome" in ua:
        browser = "Chrome"
    elif "Firefox" in ua:
        browser = "Firefox"
    elif "Safari" in ua:
        browser = "Safari"
    elif "Edge" in ua:
        browser = "Edge"

    os_name = None
    if "Windows" in ua:
        os_name = "Windows"
    elif "Mac" in ua:
        os_name = "macOS"
    elif "Linux" in ua:
        os_name = "Linux"
    elif "Android" in ua:
        os_name = "Android"
    elif "iOS" in ua or "iPhone" in ua:
        os_name = "iOS"

    return device_type, browser, os_name


async def _create_token_pair(
    db: AsyncSession,
    user: User,
    response: Response,
    request: Request,
    remember_me: bool = False,
) -> TokenResponse:
    """Create access + refresh tokens, store session, set cookies."""
    access_token = create_access_token(subject=user.email)
    refresh_token = create_refresh_token(subject=user.email)
    _set_auth_cookies(response, access_token, refresh_token)

    # Store session
    ua = _get_ua(request)
    device_type, browser, os_name = _parse_device(ua)
    expires = datetime.now(timezone.utc) + timedelta(
        days=settings.REFRESH_TOKEN_EXPIRE_DAYS if remember_me else 1
    )
    session_token = secrets.token_urlsafe(32)
    await crud.create_session(
        db, user.id, session_token, expires,
        device_type=device_type, browser=browser, os_name=os_name,
        ip_address=_get_ip(request), user_agent=ua,
    )

    # Store refresh token record
    token_hash = hashlib.sha256(refresh_token.encode()).hexdigest()
    await crud.store_refresh_token(
        db, user.id, token_hash, expires,
        device_info=f"{browser or 'Unknown'} on {os_name or 'Unknown'}",
        ip_address=_get_ip(request),
    )

    # Record login
    await crud.record_login(db, user, ip_address=_get_ip(request))

    # Audit log
    await crud.create_audit_log(
        db, user_id=user.id, action="auth.login",
        description=f"User {user.email} logged in",
        ip_address=_get_ip(request), user_agent=ua,
    )

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user=UserProfileResponse.model_validate(user),
        requires_mfa=user.mfa_enabled,
    )


async def _get_current_user_optional(
    request: Request,
    access_token: str | None = Cookie(default=None),
    db: AsyncSession = Depends(get_db),
) -> User | None:
    """Current user from cookie or header, or None if not signed in."""
    try:
        user = await get_current_user(request, access_token, db)
    except HTTPException:
        return None
    return user if user.is_active else None


async def _authenticate(db: AsyncSession, user: User | None, password: str | None, request: Request, error: str) -> User:
    """Check a password, counting failures so an account locks after repeated misses."""
    if user and is_locked(user):
        raise HTTPException(status.HTTP_423_LOCKED, "Account temporarily locked. Try again later.")

    if not user or not password or not verify_password(password, user.hashed_password):
        if user:
            await crud.increment_failed_login(db, user)
            await crud.create_security_event(
                db, user_id=user.id, event_type="failed_login",
                severity="warning", description="Incorrect password",
                ip_address=_get_ip(request), user_agent=_get_ua(request),
            )
            # get_db rolls back when we raise, which would lose the failure count.
            await db.commit()
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, error)

    if not user.is_active:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Account is deactivated")
    if user.mfa_enabled:
        # There is no working second step yet, so never let one be skipped silently.
        raise HTTPException(status.HTTP_501_NOT_IMPLEMENTED, MFA_UNAVAILABLE)
    return user


def is_locked(user: User) -> bool:
    return user.locked_until is not None and not is_past(user.locked_until)


def _new_token(purpose: str) -> str:
    """One-time token tied to a purpose, so an email link cannot reset a password."""
    return f"{purpose}.{secrets.token_urlsafe(32)}"


def _issue_token(user: User, purpose: str, lifetime: timedelta) -> str | None:
    """Store a new one-time token, or return None if one was sent moments ago.

    The pause stops anyone from flooding a person's inbox through this server.
    """
    expires = user.verification_token_expires
    if (user.verification_token or "").startswith(f"{purpose}.") and expires is not None:
        if not is_past(expires - lifetime + EMAIL_COOLDOWN):
            return None
    token = _new_token(purpose)
    user.verification_token = token
    user.verification_token_expires = datetime.now(timezone.utc) + lifetime
    return token


async def _user_for_token(db: AsyncSession, token: str, purpose: str, error: str) -> User:
    if not token.startswith(f"{purpose}."):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, error)
    result = await db.execute(select(User).where(User.verification_token == token))
    user = result.scalars().first()
    if user is None or user.verification_token_expires is None or is_past(user.verification_token_expires):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, error)
    return user


# ── Registration ────────────────────────────────────────────────────────────
@router.post("/signup", response_model=RegisterResponse, status_code=status.HTTP_201_CREATED)
async def signup(body: RegisterRequest, request: Request, background: BackgroundTasks, db: AsyncSession = Depends(get_db)):
    """Enterprise registration with support for personal, org, company, agency accounts."""
    existing = await crud.get_user_by_email(db, body.email)
    if existing:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "A user with this email already exists.")

    user = await crud.create_user(
        db, email=body.email, password=body.password, name=body.name,
        phone=body.phone, account_type=body.account_type,
    )

    # Create organization
    org_name = body.org_name or f"{body.name}'s Workspace"
    await crud.create_organization(db, name=org_name, creator_id=user.id)

    token = _issue_token(user, "verify", VERIFY_LIFETIME)
    await db.flush()

    # Audit
    await crud.create_audit_log(
        db, user_id=user.id, action="auth.signup",
        description=f"New {body.account_type} account created: {body.email}",
        ip_address=_get_ip(request), user_agent=_get_ua(request),
    )

    result = RegisterResponse(id=user.id, email=user.email, name=user.name)
    if not mailer.email_is_configured():
        result.message = "Account created."
        return result
    # Save first: the email must never go out for an account that was not stored.
    await db.commit()
    background.add_task(mailer.send_verification, result.email, token)
    return result


# ── Login ───────────────────────────────────────────────────────────────────
@router.post("/login")
async def login(
    response: Response,
    request: Request,
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: AsyncSession = Depends(get_db),
):
    """Standard OAuth2 password flow login."""
    user = await crud.get_user_by_email(db, form_data.username)
    user = await _authenticate(db, user, form_data.password, request, "Incorrect email or password")
    token_data = await _create_token_pair(db, user, response, request)
    return {"user": {"id": user.id, "email": user.email, "name": user.name}, "requires_mfa": token_data.requires_mfa}


@router.post("/login/json")
async def login_json(
    body: LoginRequest,
    response: Response,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    """JSON-based login supporting email, username, or phone."""
    user = None
    if body.email:
        user = await crud.get_user_by_email(db, body.email)
    elif body.username:
        user = await crud.get_user_by_username(db, body.username)
    elif body.phone:
        user = await crud.get_user_by_phone(db, body.phone)

    user = await _authenticate(db, user, body.password, request, "Invalid credentials")
    token_data = await _create_token_pair(db, user, response, request, body.remember_me)
    return token_data


# ── Token Refresh ───────────────────────────────────────────────────────────
@router.post("/refresh")
async def refresh_token(
    response: Response,
    request: Request,
    body: RefreshRequest | None = None,
    cookie_token: str | None = Cookie(default=None, alias="refresh_token"),
    db: AsyncSession = Depends(get_db),
):
    """Refresh access token using a valid refresh token, from the body or the login cookie."""
    token = body.refresh_token if body else cookie_token
    if not token:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid refresh token")
    try:
        payload = decode_token(token)
        if payload.get("type") != "refresh":
            raise ValueError("Not a refresh token")
        email = payload.get("sub")
    except ValueError:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid refresh token")

    user = await crud.get_user_by_email(db, email)
    if not user or not user.is_active:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "User not found")

    # Only a token we issued, that is neither revoked nor expired, may be swapped
    token_hash = hashlib.sha256(token.encode()).hexdigest()
    if await crud.get_active_refresh_token(db, token_hash) is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid refresh token")
    await crud.revoke_refresh_token(db, token_hash)

    # Issue new pair
    access_token = create_access_token(subject=user.email)
    new_refresh = create_refresh_token(subject=user.email)
    _set_auth_cookies(response, access_token, new_refresh)

    new_hash = hashlib.sha256(new_refresh.encode()).hexdigest()
    expires = datetime.now(timezone.utc) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    await crud.store_refresh_token(db, user.id, new_hash, expires, ip_address=_get_ip(request))

    return {"access_token": access_token, "refresh_token": new_refresh, "token_type": "bearer"}


# ── Logout ──────────────────────────────────────────────────────────────────
@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(
    response: Response,
    refresh_token: str | None = Cookie(default=None),
    db: AsyncSession = Depends(get_db),
):
    """Logout current session."""
    if refresh_token:
        await crud.revoke_refresh_token(db, hashlib.sha256(refresh_token.encode()).hexdigest())
    _clear_auth_cookies(response)


@router.post("/logout-all", status_code=status.HTTP_204_NO_CONTENT)
async def logout_all_devices(
    response: Response,
    request: Request,
    user: User | None = Depends(_get_current_user_optional),
    db: AsyncSession = Depends(get_db),
):
    """Logout from all devices."""
    if user:
        await crud.revoke_all_user_tokens(db, user.id)
        await crud.create_audit_log(
            db, user_id=user.id, action="auth.logout_all",
            description="User logged out from all devices",
            ip_address=_get_ip(request),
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
            db, user_id=user.id, action="auth.forgot_password",
            description="Password reset requested",
            ip_address=_get_ip(request),
        )
        await db.commit()
        background.add_task(mailer.send_password_reset, email, token)
    return {"message": "If the email exists, a reset link has been sent."}


@router.post("/reset-password")
async def reset_password(body: ResetPasswordRequest, request: Request, db: AsyncSession = Depends(get_db)):
    """Reset password using a one-time token from the forgot-password flow."""
    user = await _user_for_token(db, body.token, "reset", "Invalid or expired reset token")
    await crud.update_password(db, user, body.new_password)
    user.verification_token = None
    user.verification_token_expires = None
    user.locked_until = None
    user.failed_login_attempts = 0
    # The link was delivered to this address, so it is confirmed too.
    user.email_verified = True
    await crud.revoke_all_user_tokens(db, user.id)
    await crud.create_audit_log(
        db, user_id=user.id, action="auth.reset_password",
        description="Password was reset", ip_address=_get_ip(request),
    )
    return {"message": "Password has been reset successfully."}


@router.post("/change-password")
async def change_password(
    body: ChangePasswordRequest,
    request: Request,
    user: User = Depends(_get_current_user_optional),
    db: AsyncSession = Depends(get_db),
):
    """Change password for authenticated user."""
    if not user:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Not authenticated")
    if not verify_password(body.current_password, user.hashed_password):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Current password is incorrect")

    # Check password history
    if await crud.check_password_history(db, user.id, body.new_password):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Password was used recently. Choose a different one.")

    await crud.update_password(db, user, body.new_password)
    await crud.create_audit_log(
        db, user_id=user.id, action="auth.change_password",
        description="Password changed", ip_address=_get_ip(request),
    )
    await crud.create_security_event(
        db, user_id=user.id, event_type="password_changed",
        severity="info", ip_address=_get_ip(request),
    )
    return {"message": "Password changed successfully."}


@router.post("/password-strength")
async def check_password_strength(password: str = Body(..., embed=True, max_length=200)):
    """Check password strength. The password is sent in the body so it never lands in logs."""
    score = 0
    suggestions: list[str] = []

    if len(password) >= 8:
        score += 1
    else:
        suggestions.append("Use at least 8 characters")
    if any(c.isupper() for c in password):
        score += 1
    else:
        suggestions.append("Add uppercase letters")
    if any(c.islower() for c in password):
        score += 1
    else:
        suggestions.append("Add lowercase letters")
    if any(c.isdigit() for c in password):
        score += 1
    else:
        suggestions.append("Add numbers")
    if any(not c.isalnum() for c in password):
        score += 1
    else:
        suggestions.append("Add special characters")

    labels = ["weak", "weak", "fair", "good", "strong", "very_strong"]
    return PasswordStrengthResponse(score=min(score, 4), label=labels[min(score, 4)], suggestions=suggestions)


# ── MFA ─────────────────────────────────────────────────────────────────────
@router.post("/mfa/setup")
async def setup_mfa(
    request: Request,
    user: User = Depends(_get_current_user_optional),
    db: AsyncSession = Depends(get_db),
):
    """Initialize MFA setup. Not built yet, so it says so instead of pretending."""
    if not user:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Not authenticated")
    raise HTTPException(status.HTTP_501_NOT_IMPLEMENTED, MFA_UNAVAILABLE)


@router.post("/mfa/verify")
async def verify_mfa(body: MFAVerifyRequest):
    """Verify an MFA code. Rejects every code until real TOTP checking exists."""
    raise HTTPException(status.HTTP_501_NOT_IMPLEMENTED, MFA_UNAVAILABLE)


@router.get("/mfa/status")
async def mfa_status(
    user: User = Depends(_get_current_user_optional),
    db: AsyncSession = Depends(get_db),
):
    """Get MFA status for current user."""
    if not user:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Not authenticated")
    remaining = await crud.get_recovery_codes_remaining(db, user.id)
    return MFAStatusResponse(
        enabled=user.mfa_enabled,
        method=user.mfa_type,
        recovery_codes_remaining=remaining,
    )


@router.post("/mfa/disable")
async def disable_mfa(
    request: Request,
    user: User = Depends(_get_current_user_optional),
    db: AsyncSession = Depends(get_db),
):
    """Disable MFA for current user."""
    if not user:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Not authenticated")
    await crud.disable_mfa(db, user.id)
    user.mfa_enabled = False
    user.mfa_secret = None
    user.mfa_type = None
    await db.flush()
    await crud.create_audit_log(
        db, user_id=user.id, action="mfa.disabled",
        description="MFA disabled", ip_address=_get_ip(request),
    )
    return {"message": "MFA disabled"}


@router.post("/mfa/recovery-codes")
async def generate_recovery_codes_endpoint(
    request: Request,
    user: User = Depends(_get_current_user_optional),
    db: AsyncSession = Depends(get_db),
):
    """Generate new recovery codes (invalidates previous ones)."""
    if not user:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Not authenticated")
    codes = await crud.generate_recovery_codes(db, user.id)
    return RecoveryCodesResponse(codes=codes)


# ── Social Auth ─────────────────────────────────────────────────────────────
@router.get("/social/accounts")
async def list_social_accounts(
    user: User = Depends(_get_current_user_optional),
    db: AsyncSession = Depends(get_db),
):
    """List linked social accounts."""
    if not user:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Not authenticated")
    accounts = await crud.get_social_accounts(db, user.id)
    return [SocialAccountResponse.model_validate(a) for a in accounts]


@router.post("/social/link")
async def link_social(
    body: SocialLinkRequest,
    user: User = Depends(_get_current_user_optional),
    db: AsyncSession = Depends(get_db),
):
    """Link a social account."""
    if not user:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Not authenticated")
    account = await crud.link_social_account(
        db, user.id, body.provider, body.provider_user_id,
        email=body.email, access_token=body.access_token,
    )
    await crud.create_audit_log(
        db, user_id=user.id, action="social.linked",
        description=f"Linked {body.provider} account",
    )
    return SocialAccountResponse.model_validate(account)


@router.delete("/social/{provider}")
async def unlink_social(
    provider: str,
    user: User = Depends(_get_current_user_optional),
    db: AsyncSession = Depends(get_db),
):
    """Unlink a social account."""
    if not user:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Not authenticated")
    await crud.unlink_social_account(db, user.id, provider)
    await crud.create_audit_log(
        db, user_id=user.id, action="social.unlinked",
        description=f"Unlinked {provider} account",
    )
    return {"message": f"{provider} account unlinked"}


# ── Email Verification ──────────────────────────────────────────────────────
@router.post("/verify-email")
async def verify_email(body: VerifyEmailRequest, db: AsyncSession = Depends(get_db)):
    """Verify email using token."""
    user = await _user_for_token(db, body.token, "verify", "Invalid or expired verification token")
    user.email_verified = True
    user.verification_token = None
    user.verification_token_expires = None
    await db.flush()
    return {"message": "Email verified successfully"}


@router.post("/verify-email/resend")
async def resend_verification(body: ResendVerificationRequest, background: BackgroundTasks, db: AsyncSession = Depends(get_db)):
    """Resend email verification."""
    if not mailer.email_is_configured():
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, EMAIL_UNAVAILABLE)
    user = await crud.get_user_by_email(db, body.email)
    if user and user.is_active and not user.email_verified and (token := _issue_token(user, "verify", VERIFY_LIFETIME)):
        email = user.email
        await db.commit()
        background.add_task(mailer.send_verification, email, token)
    return {"message": "If the email exists, a verification link has been sent."}


# ── Magic Link ──────────────────────────────────────────────────────────────
@router.post("/magic-link")
async def send_magic_link(body: MagicLinkRequest, request: Request, db: AsyncSession = Depends(get_db)):
    """Send a magic link for passwordless login."""
    user = await crud.get_user_by_email(db, body.email)
    if user:
        token = _new_token("magic")
        user.verification_token = token
        user.verification_token_expires = datetime.now(timezone.utc) + timedelta(minutes=15)
        await db.flush()
    return {"message": "If the email exists, a magic link has been sent."}


@router.post("/magic-link/verify")
async def verify_magic_link(
    body: MagicLinkVerify,
    response: Response,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    """Verify magic link token and login."""
    user = await _user_for_token(db, body.token, "magic", "Invalid or expired magic link")
    if not user.is_active:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Account is deactivated")
    if user.mfa_enabled:
        raise HTTPException(status.HTTP_501_NOT_IMPLEMENTED, MFA_UNAVAILABLE)

    user.verification_token = None
    user.email_verified = True
    token_data = await _create_token_pair(db, user, response, request)
    return token_data
