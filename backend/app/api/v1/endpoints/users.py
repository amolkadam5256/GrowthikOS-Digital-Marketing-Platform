"""Phase 5 – User endpoints (kept for backward compatibility)."""

from fastapi import APIRouter, Depends
from app.core.dependencies import get_current_active_user
from app.modules.identity.schemas import UserProfileResponse
from app.modules.users.models import User

router = APIRouter()


@router.get("/me", response_model=UserProfileResponse)
async def get_current_user(user: User = Depends(get_current_active_user)):
    """Return the authenticated user's profile."""
    return UserProfileResponse.model_validate(user)
