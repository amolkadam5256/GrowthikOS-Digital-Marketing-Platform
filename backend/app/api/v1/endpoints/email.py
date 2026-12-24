from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.core.dependencies import get_current_active_user
from app.modules.email import crud
from app.modules.email.models import EmailList, EmailTemplate
from app.modules.email.schemas import (
    EmailListCreate, EmailListInDB,
    EmailContactCreate, EmailContactInDB,
    EmailTemplateCreate, EmailTemplateInDB,
    EmailCampaignCreate, EmailCampaignInDB,
    EmailStats,
)
from app.modules.organizations.crud import get_user_organizations

router = APIRouter()


async def _get_org_id(current_user, db: AsyncSession) -> int:
    orgs = await get_user_organizations(db, current_user.id)
    if not orgs:
        raise HTTPException(status_code=404, detail="No organization found for this user.")
    return orgs[0].id


async def _ensure_own(db: AsyncSession, model, row_id: int | None, org_id: int) -> None:
    """Reject ids that belong to another organization."""
    if row_id is None:
        return
    row = await db.get(model, row_id)
    if row is None or row.org_id != org_id:
        raise HTTPException(status_code=404, detail=f"{model.__name__.removeprefix('Email').removeprefix('WhatsApp')} not found")


# ── Stats ─────────────────────────────────────────────────────────────────────

@router.get("/stats", response_model=EmailStats)
async def email_stats(
    current_user=Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(current_user, db)
    return await crud.get_stats(db, org_id)


# ── Lists ─────────────────────────────────────────────────────────────────────

@router.get("/lists", response_model=list[EmailListInDB])
async def list_email_lists(
    current_user=Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(current_user, db)
    return await crud.list_email_lists(db, org_id)


@router.post("/lists", response_model=EmailListInDB, status_code=status.HTTP_201_CREATED)
async def create_email_list(
    list_in: EmailListCreate,
    current_user=Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(current_user, db)
    obj = await crud.create_email_list(db, org_id, list_in)
    await db.commit()
    await db.refresh(obj)
    return obj


# ── Contacts ─────────────────────────────────────────────────────────────────

@router.get("/contacts", response_model=list[EmailContactInDB])
async def list_contacts(
    list_id: int | None = None,
    skip: int = 0,
    limit: int = 100,
    current_user=Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(current_user, db)
    return await crud.list_contacts(db, org_id, list_id=list_id, skip=skip, limit=limit)


@router.post("/contacts", response_model=EmailContactInDB, status_code=status.HTTP_201_CREATED)
async def create_contact(
    contact_in: EmailContactCreate,
    current_user=Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(current_user, db)
    await _ensure_own(db, EmailList, contact_in.list_id, org_id)
    obj = await crud.create_contact(db, org_id, contact_in)
    await db.commit()
    await db.refresh(obj)
    return obj


@router.delete("/contacts/{contact_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_contact(
    contact_id: int,
    current_user=Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(current_user, db)
    deleted = await crud.delete_contact(db, org_id, contact_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Contact not found")
    await db.commit()


# ── Templates ─────────────────────────────────────────────────────────────────

@router.get("/templates", response_model=list[EmailTemplateInDB])
async def list_templates(
    current_user=Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(current_user, db)
    return await crud.list_templates(db, org_id)


@router.post("/templates", response_model=EmailTemplateInDB, status_code=status.HTTP_201_CREATED)
async def create_template(
    template_in: EmailTemplateCreate,
    current_user=Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(current_user, db)
    obj = await crud.create_template(db, org_id, template_in)
    await db.commit()
    await db.refresh(obj)
    return obj


# ── Campaigns ─────────────────────────────────────────────────────────────────

@router.get("/campaigns", response_model=list[EmailCampaignInDB])
async def list_campaigns(
    skip: int = 0,
    limit: int = 50,
    current_user=Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(current_user, db)
    return await crud.list_campaigns(db, org_id, skip=skip, limit=limit)


@router.post("/campaigns", response_model=EmailCampaignInDB, status_code=status.HTTP_201_CREATED)
async def create_campaign(
    campaign_in: EmailCampaignCreate,
    current_user=Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(current_user, db)
    await _ensure_own(db, EmailList, campaign_in.list_id, org_id)
    await _ensure_own(db, EmailTemplate, campaign_in.template_id, org_id)
    obj = await crud.create_campaign(db, org_id, campaign_in)
    await db.commit()
    await db.refresh(obj)
    return obj
