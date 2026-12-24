from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.core.dependencies import get_current_active_superuser
from app.modules.organizations.crud import list_organizations, list_modules, get_org_modules, update_organization_module
from app.modules.organizations.schemas import OrganizationInDB, ModuleInDB, OrganizationModuleUpdate

router = APIRouter()

@router.get("/organizations", response_model=list[OrganizationInDB])
async def get_organizations(
    _: object = Depends(get_current_active_superuser),
    db: AsyncSession = Depends(get_db),
):
    return await list_organizations(db)

@router.get("/modules", response_model=list[ModuleInDB])
async def get_modules(
    _: object = Depends(get_current_active_superuser),
    db: AsyncSession = Depends(get_db),
):
    return await list_modules(db)

@router.patch("/organizations/{org_id}/modules/{module_id}")
async def patch_org_module(
    org_id: int,
    module_id: int,
    payload: OrganizationModuleUpdate,
    _: object = Depends(get_current_active_superuser),
    db: AsyncSession = Depends(get_db),
):
    org_module = await update_organization_module(
        db,
        org_id,
        module_id,
        is_enabled=payload.is_enabled,
        usage_limit=payload.usage_limit,
        usage_current=payload.usage_current,
    )
    if org_module is None:
        raise HTTPException(status_code=404, detail="Organization module not found")
    return org_module
