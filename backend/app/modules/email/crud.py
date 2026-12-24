from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.email.models import EmailList, EmailContact, EmailTemplate, EmailCampaign
from app.modules.email.schemas import (
    EmailListCreate, EmailContactCreate,
    EmailTemplateCreate, EmailCampaignCreate
)


# ── Lists ─────────────────────────────────────────────────────────────────────

async def list_email_lists(db: AsyncSession, org_id: int) -> list[EmailList]:
    result = await db.execute(
        select(EmailList).where(EmailList.org_id == org_id).order_by(EmailList.created_at.desc())
    )
    return list(result.scalars().all())

async def create_email_list(db: AsyncSession, org_id: int, list_in: EmailListCreate) -> EmailList:
    db_obj = EmailList(org_id=org_id, **list_in.model_dump())
    db.add(db_obj)
    await db.flush()
    return db_obj


# ── Contacts ──────────────────────────────────────────────────────────────────

async def list_contacts(db: AsyncSession, org_id: int, list_id: int | None = None, skip: int = 0, limit: int = 100) -> list[EmailContact]:
    stmt = select(EmailContact).where(EmailContact.org_id == org_id)
    if list_id:
        stmt = stmt.where(EmailContact.list_id == list_id)
    result = await db.execute(stmt.order_by(EmailContact.created_at.desc()).offset(skip).limit(limit))
    return list(result.scalars().all())

async def count_contacts(db: AsyncSession, org_id: int) -> int:
    result = await db.execute(
        select(func.count()).select_from(EmailContact).where(EmailContact.org_id == org_id)
    )
    return result.scalar_one()

async def create_contact(db: AsyncSession, org_id: int, contact_in: EmailContactCreate) -> EmailContact:
    db_obj = EmailContact(org_id=org_id, **contact_in.model_dump())
    db.add(db_obj)
    await db.flush()
    return db_obj

async def delete_contact(db: AsyncSession, org_id: int, contact_id: int) -> bool:
    result = await db.execute(
        select(EmailContact).where(EmailContact.id == contact_id, EmailContact.org_id == org_id)
    )
    obj = result.scalars().first()
    if obj:
        await db.delete(obj)
        return True
    return False


# ── Templates ─────────────────────────────────────────────────────────────────

async def list_templates(db: AsyncSession, org_id: int) -> list[EmailTemplate]:
    result = await db.execute(
        select(EmailTemplate).where(EmailTemplate.org_id == org_id).order_by(EmailTemplate.created_at.desc())
    )
    return list(result.scalars().all())

async def create_template(db: AsyncSession, org_id: int, template_in: EmailTemplateCreate) -> EmailTemplate:
    db_obj = EmailTemplate(org_id=org_id, **template_in.model_dump())
    db.add(db_obj)
    await db.flush()
    return db_obj


# ── Campaigns ─────────────────────────────────────────────────────────────────

async def list_campaigns(db: AsyncSession, org_id: int, skip: int = 0, limit: int = 50) -> list[EmailCampaign]:
    result = await db.execute(
        select(EmailCampaign)
        .where(EmailCampaign.org_id == org_id)
        .order_by(EmailCampaign.created_at.desc())
        .offset(skip).limit(limit)
    )
    return list(result.scalars().all())

async def create_campaign(db: AsyncSession, org_id: int, campaign_in: EmailCampaignCreate) -> EmailCampaign:
    db_obj = EmailCampaign(org_id=org_id, **campaign_in.model_dump())
    db.add(db_obj)
    await db.flush()
    return db_obj


# ── Stats ─────────────────────────────────────────────────────────────────────

async def get_stats(db: AsyncSession, org_id: int) -> dict:
    contacts = await count_contacts(db, org_id)
    lists_result = await db.execute(
        select(func.count()).select_from(EmailList).where(EmailList.org_id == org_id)
    )
    total_lists = lists_result.scalar_one()
    result = await db.execute(
        select(
            func.count(EmailCampaign.id),
            func.coalesce(func.sum(EmailCampaign.sent_count), 0),
            func.coalesce(func.sum(EmailCampaign.opened_count), 0),
            func.coalesce(func.sum(EmailCampaign.clicked_count), 0),
            func.coalesce(func.sum(EmailCampaign.bounced_count), 0),
            func.coalesce(func.sum(EmailCampaign.unsubscribed_count), 0),
        ).where(EmailCampaign.org_id == org_id)
    )
    row = result.one()
    total_campaigns, sent, opened, clicked, bounced, unsubs = row
    open_rate = round((opened / sent * 100) if sent else 0, 1)
    click_rate = round((clicked / sent * 100) if sent else 0, 1)
    bounce_rate = round((bounced / sent * 100) if sent else 0, 1)
    unsub_rate = round((unsubs / sent * 100) if sent else 0, 1)
    return {
        "total_contacts": contacts,
        "total_lists": int(total_lists),
        "total_campaigns": int(total_campaigns),
        "emails_sent": int(sent),
        "open_rate": open_rate,
        "click_rate": click_rate,
        "bounce_rate": bounce_rate,
        "unsubscribe_rate": unsub_rate,
    }
