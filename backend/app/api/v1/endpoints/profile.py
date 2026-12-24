"""Phase 5 – User Profile & Preferences API endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.modules.identity import crud
from app.modules.identity.schemas import (
    PreferencesResponse,
    PreferencesUpdate,
    UserProfileResponse,
    UserProfileUpdate,
)
from app.modules.users.models import User
from app.core.dependencies import get_current_active_user

router = APIRouter()


def _get_ip(request: Request) -> str:
    return request.headers.get("x-forwarded-for", request.client.host if request.client else "unknown")


# ── Profile ─────────────────────────────────────────────────────────────────
@router.get("/me", response_model=UserProfileResponse)
async def get_profile(user: User = Depends(get_current_active_user)):
    """Return the authenticated user's full profile."""
    return UserProfileResponse.model_validate(user)


@router.patch("/me", response_model=UserProfileResponse)
async def update_profile(
    body: UserProfileUpdate,
    request: Request,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update user profile fields."""
    updates = body.model_dump(exclude_unset=True)
    if updates:
        await crud.update_user_profile(db, user, **updates)
        await crud.create_audit_log(
            db, user_id=user.id, action="profile.updated",
            description=f"Profile updated: {', '.join(updates.keys())}",
            ip_address=_get_ip(request),
        )
    return UserProfileResponse.model_validate(user)


# ── Preferences ─────────────────────────────────────────────────────────────
@router.get("/me/preferences", response_model=PreferencesResponse)
async def get_preferences(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get user preferences."""
    pref = await crud.get_preferences(db, user.id)
    if not pref:
        # Return defaults
        return PreferencesResponse(
            theme="auto", language="en", timezone="UTC",
            sidebar_collapsed=False, keyboard_shortcuts=True,
        )
    return PreferencesResponse.model_validate(pref)


@router.patch("/me/preferences", response_model=PreferencesResponse)
async def update_preferences(
    body: PreferencesUpdate,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update user preferences."""
    updates = body.model_dump(exclude_unset=True)
    pref = await crud.upsert_preferences(db, user.id, **updates)
    return PreferencesResponse.model_validate(pref)
