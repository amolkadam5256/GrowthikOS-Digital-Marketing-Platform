"""The signed-in person's profile, photo, preferences, and the reward for completing them."""

from __future__ import annotations

import secrets

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy import func, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.client import client_ip
from app.core.dependencies import current_org, get_current_active_user
from app.database import get_db
from app.modules.identity import crud
from app.modules.identity.models import CreditEntry, UserAvatar
from app.modules.identity.schemas import (
    PreferencesResponse,
    PreferencesUpdate,
    ProfileCompletion,
    UserProfileResponse,
    UserProfileUpdate,
)
from app.modules.organizations.models import Organization
from app.modules.users.models import User

router = APIRouter()

PROFILE_REWARD = 100
MAX_PHOTO = 300_000


# ── Profile ─────────────────────────────────────────────────────────────────
@router.get("/me", response_model=UserProfileResponse)
async def get_profile(user: User = Depends(get_current_active_user)):
    return UserProfileResponse.model_validate(user)


@router.patch("/me", response_model=UserProfileResponse)
async def update_profile(
    body: UserProfileUpdate, request: Request,
    user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db),
):
    updates = body.model_dump(exclude_unset=True)
    email = updates.pop("email", None)
    if email and email != user.email:
        if user.email:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Your email address cannot be changed here. Please contact support.")
        if await crud.get_user_by_email(db, email):
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Another account uses this email address.")
        user.email, user.email_verified = email, False
    if "phone" in updates:
        phone = updates.pop("phone")
        if phone is None and not user.email:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Add an email address before removing your mobile number.")
        if phone != user.phone:
            if phone and await crud.get_user_by_phone(db, phone):
                raise HTTPException(status.HTTP_400_BAD_REQUEST, "Another account uses this mobile number.")
            user.phone, user.phone_verified = phone, False
    for key, value in updates.items():
        setattr(user, key, value)
    if user.name is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Enter your name.")
    await db.flush()
    await crud.create_audit_log(
        db, user_id=user.id, action="profile.updated",
        description=f"Profile updated: {', '.join(body.model_fields_set)}", ip_address=client_ip(request),
    )
    await db.refresh(user)
    return UserProfileResponse.model_validate(user)


# ── Photo ───────────────────────────────────────────────────────────────────
def _image_type(data: bytes) -> str | None:
    """Read the type from the content. The name and the header can lie."""
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if data.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "image/webp"
    return None


@router.put("/me/avatar", response_model=UserProfileResponse)
async def save_avatar(request: Request, user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db)):
    """Save a profile photo sent as the raw body: PNG, JPEG or WebP."""
    data = await request.body()
    kind = _image_type(data)
    if kind is None:
        raise HTTPException(status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, "Use a PNG, JPEG or WebP photo.")
    if len(data) > MAX_PHOTO:
        raise HTTPException(status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, "This photo is too large.")
    values = {"key": secrets.token_urlsafe(24), "content_type": kind, "data": data}
    await db.execute(
        insert(UserAvatar).values(user_id=user.id, **values).on_conflict_do_update(index_elements=["user_id"], set_=values)
    )
    user.avatar_url = f"/api/v1/profile/avatars/{values['key']}"
    await db.flush()
    await db.refresh(user)
    return UserProfileResponse.model_validate(user)


@router.get("/avatars/{key}")
async def get_avatar(key: str, db: AsyncSession = Depends(get_db)):
    photo = (await db.execute(select(UserAvatar).where(UserAvatar.key == key))).scalars().first()
    if photo is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Photo not found")
    return Response(photo.data, media_type=photo.content_type, headers={
        "Cache-Control": "private, max-age=86400, immutable",
        "Content-Security-Policy": "default-src 'none'; sandbox",
    })


# ── Reminder and reward ─────────────────────────────────────────────────────
async def _completion(db: AsyncSession, user: User) -> tuple[ProfileCompletion, int]:
    org_id = await current_org(db, user)
    org = await db.get(Organization, org_id)
    fields = [
        ("Your name", user.name), ("Email address", user.email), ("Mobile number", user.phone),
        ("Profile photo", user.avatar_url), ("Job title", user.job_title), ("Industry", org.industry),
        ("Website", org.website), ("Team size", org.team_size),
        ("People who will use GrowthikOS", org.account_handlers), ("Monthly marketing budget", org.marketing_budget),
    ]
    missing = [label for label, value in fields if not value]
    paid = (await db.execute(select(CreditEntry.id).where(CreditEntry.once_key.in_(_reward_keys(user, org_id))))).first()
    credits = (await db.execute(
        select(func.coalesce(func.sum(CreditEntry.amount), 0)).where(CreditEntry.org_id == org_id)
    )).scalar_one()
    note = "Confirm your email address to receive the credits." if not missing and not paid and not user.email_verified else None
    return ProfileCompletion(
        percent=round(100 * (len(fields) - len(missing)) / len(fields)), missing=missing, reward=PROFILE_REWARD,
        reward_received=paid is not None, can_claim=not missing and paid is None and user.email_verified,
        note=note, credits=credits,
    ), org_id


def _reward_keys(user: User, org_id: int) -> list[str]:
    """One reward per person and per organization, or teammates could collect it again and again."""
    return [f"profile:user:{user.id}", f"profile:org:{org_id}"]


@router.get("/me/completion", response_model=ProfileCompletion)
async def profile_completion(user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db)):
    return (await _completion(db, user))[0]


@router.post("/me/completion/claim", response_model=ProfileCompletion)
async def claim_reward(user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db)):
    """Pay the reward once. The unique key makes a double click harmless."""
    state, org_id = await _completion(db, user)
    if not state.can_claim:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, state.note or "Complete your profile first, or the credits were already given.")
    for key, amount in zip(_reward_keys(user, org_id), (PROFILE_REWARD, 0), strict=True):
        done = await db.execute(
            insert(CreditEntry)
            .values(org_id=org_id, user_id=user.id, amount=amount, reason="Profile completed", once_key=key)
            .on_conflict_do_nothing(index_elements=["once_key"]).returning(CreditEntry.id)
        )
        if done.first() is None:
            raise HTTPException(status.HTTP_409_CONFLICT, "The credits were already given.")
    return (await _completion(db, user))[0]


# ── Preferences ─────────────────────────────────────────────────────────────
@router.get("/me/preferences", response_model=PreferencesResponse)
async def get_preferences(user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db)):
    pref = await crud.get_preferences(db, user.id)
    if not pref:
        return PreferencesResponse(
            theme="auto", language="en", timezone="UTC", sidebar_collapsed=False, keyboard_shortcuts=True,
        )
    return PreferencesResponse.model_validate(pref)


@router.patch("/me/preferences", response_model=PreferencesResponse)
async def update_preferences(
    body: PreferencesUpdate, user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db),
):
    pref = await crud.upsert_preferences(db, user.id, **body.model_dump(exclude_unset=True))
    return PreferencesResponse.model_validate(pref)
