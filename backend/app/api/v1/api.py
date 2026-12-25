from fastapi import APIRouter
from app.api.v1.endpoints import (
    analytics,
    auth,
    users,
    organizations,
    admin,
    profile,
    security,
    social,
    roles,
    billing,
    crm,
    onboarding,
    dashboard,
    email,
    whatsapp,
    whatsapp_webhook,
)
from app.modules.framework import router as framework_router

api_router = APIRouter()
api_router.include_router(analytics.router, prefix="/analytics", tags=["analytics"])
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(social.router, prefix="/auth/social", tags=["auth"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(profile.router, prefix="/profile", tags=["profile"])
api_router.include_router(organizations.router, prefix="/organizations", tags=["organizations"])
api_router.include_router(security.router, prefix="/security", tags=["security"])
api_router.include_router(roles.router, prefix="/roles", tags=["roles"])
api_router.include_router(admin.router, prefix="/admin", tags=["admin"])
api_router.include_router(billing.router, prefix="/billing", tags=["billing"])
api_router.include_router(onboarding.router, prefix="/onboarding", tags=["onboarding"])
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])
api_router.include_router(email.router, prefix="/email", tags=["email"])
api_router.include_router(whatsapp.router, prefix="/whatsapp", tags=["whatsapp"])
api_router.include_router(whatsapp_webhook.router, prefix="/whatsapp", tags=["whatsapp"])
api_router.include_router(crm.router, prefix="/crm", tags=["crm"])
api_router.include_router(framework_router, prefix="/modules", tags=["modules"])
