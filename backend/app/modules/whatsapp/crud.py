from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.whatsapp.models import (
    WhatsAppContact,
    WhatsAppTemplate,
    WhatsAppBroadcast,
    WhatsAppMessage,
    WhatsAppConversation,
    WhatsAppConversationMessage,
    WhatsAppConversationNote,
)
from app.modules.whatsapp.schemas import (
    WhatsAppContactCreate,
    WhatsAppTemplateCreate,
    WhatsAppBroadcastCreate,
    WhatsAppBroadcastUpdate,
    WhatsAppConversationCreate,
    WhatsAppConversationUpdate,
    WhatsAppConversationMessageCreate,
    WhatsAppConversationNoteCreate,
)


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

async def create_contact(db: AsyncSession, org_id: int, contact_in: WhatsAppContactCreate) -> WhatsAppContact:
    db_obj = WhatsAppContact(org_id=org_id, **contact_in.model_dump())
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
    db_obj = WhatsAppBroadcast(org_id=org_id, **broadcast_in.model_dump())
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


# â”€â”€ Conversations â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

async def list_conversations(db: AsyncSession, org_id: int, skip: int = 0, limit: int = 50) -> list[WhatsAppConversation]:
    result = await db.execute(
        select(WhatsAppConversation)
        .where(WhatsAppConversation.org_id == org_id)
        .order_by(WhatsAppConversation.last_message_at.desc().nullslast(), WhatsAppConversation.created_at.desc())
        .offset(skip)
        .limit(limit)
    )
    return list(result.scalars().all())


async def get_conversation(db: AsyncSession, org_id: int, conversation_id: int) -> WhatsAppConversation | None:
    result = await db.execute(
        select(WhatsAppConversation).where(
            WhatsAppConversation.id == conversation_id,
            WhatsAppConversation.org_id == org_id,
        )
    )
    return result.scalars().first()


async def create_conversation(db: AsyncSession, org_id: int, conversation_in: WhatsAppConversationCreate) -> WhatsAppConversation:
    db_obj = WhatsAppConversation(org_id=org_id, **conversation_in.model_dump())
    db.add(db_obj)
    await db.flush()
    return db_obj


async def update_conversation(
    db: AsyncSession,
    org_id: int,
    conversation_id: int,
    conversation_in: WhatsAppConversationUpdate,
) -> WhatsAppConversation | None:
    obj = await get_conversation(db, org_id, conversation_id)
    if not obj:
        return None
    for key, value in conversation_in.model_dump(exclude_unset=True).items():
        setattr(obj, key, value)
    await db.flush()
    return obj


async def list_messages(db: AsyncSession, org_id: int, conversation_id: int, skip: int = 0, limit: int = 100) -> list[WhatsAppConversationMessage]:
    result = await db.execute(
        select(WhatsAppConversationMessage)
        .where(
            WhatsAppConversationMessage.org_id == org_id,
            WhatsAppConversationMessage.conversation_id == conversation_id,
        )
        .order_by(WhatsAppConversationMessage.created_at.asc())
        .offset(skip)
        .limit(limit)
    )
    return list(result.scalars().all())


async def create_message(
    db: AsyncSession,
    org_id: int,
    message_in: WhatsAppConversationMessageCreate,
) -> WhatsAppConversationMessage:
    db_obj = WhatsAppConversationMessage(org_id=org_id, **message_in.model_dump())
    db.add(db_obj)
    await db.flush()
    return db_obj


async def add_note(db: AsyncSession, org_id: int, note_in: WhatsAppConversationNoteCreate) -> WhatsAppConversationNote:
    db_obj = WhatsAppConversationNote(org_id=org_id, **note_in.model_dump())
    db.add(db_obj)
    await db.flush()
    return db_obj
