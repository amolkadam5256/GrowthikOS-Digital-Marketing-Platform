from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.whatsapp.models import (
    WhatsAppBroadcast, WhatsAppContact, WhatsAppConversation, WhatsAppConversationNote, WhatsAppOptOut, WhatsAppTemplate,
)
from app.modules.whatsapp.schemas import WhatsAppBroadcastCreate, WhatsAppContactCreate, WhatsAppTemplateCreate


# ── Contacts ─────────────────────────────────────────────────────────────────

async def list_contacts(db: AsyncSession, org_id: int, skip: int = 0, limit: int = 100) -> list[WhatsAppContact]:
    result = await db.execute(
        select(WhatsAppContact)
        .where(WhatsAppContact.org_id == org_id)
        .order_by(WhatsAppContact.created_at.desc())
        .offset(skip).limit(limit)
    )
    return list(result.scalars().all())

async def count_contacts(db: AsyncSession, org_id: int) -> int:
    result = await db.execute(
        select(func.count()).select_from(WhatsAppContact).where(WhatsAppContact.org_id == org_id)
    )
    return result.scalar_one()

async def has_phone(db: AsyncSession, org_id: int, phone: str) -> bool:
    found = select(WhatsAppContact.id).where(WhatsAppContact.org_id == org_id, WhatsAppContact.phone == phone).limit(1)
    return (await db.execute(found)).first() is not None

async def opted_out(db: AsyncSession, org_id: int, phones: list[str]) -> set[str]:
    """The numbers among these that asked to stop, also when their contact was deleted since."""
    found = select(WhatsAppOptOut.address).where(WhatsAppOptOut.org_id == org_id, WhatsAppOptOut.address.in_(phones))
    return set((await db.execute(found)).scalars())

async def create_contact(db: AsyncSession, org_id: int, contact_in: WhatsAppContactCreate) -> WhatsAppContact:
    db_obj = WhatsAppContact(org_id=org_id, **contact_in.model_dump())
    if await opted_out(db, org_id, [contact_in.phone]):
        db_obj.opt_in = False  # only the person can undo a stop
    db.add(db_obj)
    await db.flush()
    return db_obj

async def delete_contact(db: AsyncSession, org_id: int, contact_id: int) -> bool:
    result = await db.execute(
        select(WhatsAppContact).where(WhatsAppContact.id == contact_id, WhatsAppContact.org_id == org_id)
    )
    obj = result.scalars().first()
    if obj:
        await db.delete(obj)
        return True
    return False


# ── Templates ────────────────────────────────────────────────────────────────

async def list_templates(db: AsyncSession, org_id: int) -> list[WhatsAppTemplate]:
    result = await db.execute(
        select(WhatsAppTemplate).where(WhatsAppTemplate.org_id == org_id).order_by(WhatsAppTemplate.created_at.desc())
    )
    return list(result.scalars().all())

async def create_template(db: AsyncSession, org_id: int, template_in: WhatsAppTemplateCreate) -> WhatsAppTemplate:
    db_obj = WhatsAppTemplate(org_id=org_id, **template_in.model_dump())
    db.add(db_obj)
    await db.flush()
    return db_obj


# ── Broadcasts ───────────────────────────────────────────────────────────────

async def list_broadcasts(db: AsyncSession, org_id: int, skip: int = 0, limit: int = 50) -> list[WhatsAppBroadcast]:
    result = await db.execute(
        select(WhatsAppBroadcast)
        .where(WhatsAppBroadcast.org_id == org_id)
        .order_by(WhatsAppBroadcast.created_at.desc())
        .offset(skip).limit(limit)
    )
    return list(result.scalars().all())

async def create_broadcast(db: AsyncSession, org_id: int, broadcast_in: WhatsAppBroadcastCreate) -> WhatsAppBroadcast:
    db_obj = WhatsAppBroadcast(
        org_id=org_id, **broadcast_in.model_dump(), audience="group" if broadcast_in.group_id else "all",
    )
    db.add(db_obj)
    await db.flush()
    return db_obj

async def get_broadcast(db: AsyncSession, org_id: int, broadcast_id: int) -> WhatsAppBroadcast | None:
    result = await db.execute(
        select(WhatsAppBroadcast).where(
            WhatsAppBroadcast.id == broadcast_id, WhatsAppBroadcast.org_id == org_id
        )
    )
    return result.scalars().first()


# ── Stats ────────────────────────────────────────────────────────────────────

async def get_stats(db: AsyncSession, org_id: int) -> dict:
    contacts = await count_contacts(db, org_id)
    result = await db.execute(
        select(
            func.count(WhatsAppBroadcast.id),
            func.coalesce(func.sum(WhatsAppBroadcast.sent_count), 0),
            func.coalesce(func.sum(WhatsAppBroadcast.delivered_count), 0),
            func.coalesce(func.sum(WhatsAppBroadcast.read_count), 0),
            func.coalesce(func.sum(WhatsAppBroadcast.failed_count), 0),
        ).where(WhatsAppBroadcast.org_id == org_id)
    )
    row = result.one()
    total_broadcasts, sent, delivered, read, failed = row
    delivered_rate = round((delivered / sent * 100) if sent else 0, 1)
    read_rate = round((read / delivered * 100) if delivered else 0, 1)
    return {
        "total_contacts": contacts,
        "total_broadcasts": total_broadcasts,
        "messages_sent": int(sent),
        "delivered_rate": delivered_rate,
        "read_rate": read_rate,
        "failed_count": int(failed),
    }




# ── Conversations ───────────────────────────────────────────────────────────

async def get_conversation(db: AsyncSession, org_id: int, conversation_id: int) -> WhatsAppConversation | None:
    result = await db.execute(select(WhatsAppConversation).where(
        WhatsAppConversation.id == conversation_id, WhatsAppConversation.org_id == org_id,
    ))
    return result.scalars().first()


async def conversation_for(db: AsyncSession, org_id: int, contact_id: int) -> WhatsAppConversation:
    """The chat with this contact. There is one for each person."""
    found = (await db.execute(select(WhatsAppConversation).where(
        WhatsAppConversation.org_id == org_id, WhatsAppConversation.contact_id == contact_id,
    ).order_by(WhatsAppConversation.id.desc()).limit(1))).scalar_one_or_none()
    if found is None:
        found = WhatsAppConversation(org_id=org_id, contact_id=contact_id, status="OPEN")
        db.add(found)
        await db.flush()
    return found


async def add_note(db: AsyncSession, org_id: int, conversation_id: int, user_id: int, body: str) -> WhatsAppConversationNote:
    note = WhatsAppConversationNote(org_id=org_id, conversation_id=conversation_id, created_by=user_id, body=body)
    db.add(note)
    await db.flush()
    return note


async def list_notes(db: AsyncSession, conversation_id: int) -> list[WhatsAppConversationNote]:
    result = await db.execute(select(WhatsAppConversationNote).where(
        WhatsAppConversationNote.conversation_id == conversation_id,
    ).order_by(WhatsAppConversationNote.id.desc()).limit(50))
    return list(result.scalars().all())
