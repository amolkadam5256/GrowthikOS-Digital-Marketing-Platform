from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.core.dependencies import get_current_active_user
from app.modules.whatsapp import crud
from app.modules.whatsapp.models import WhatsAppContact, WhatsAppConversation, WhatsAppTemplate
from app.modules.whatsapp.schemas import (
    WhatsAppContactCreate, WhatsAppContactInDB,
    WhatsAppTemplateCreate, WhatsAppTemplateInDB,
    WhatsAppBroadcastCreate, WhatsAppBroadcastInDB,
    WhatsAppStats,
    WhatsAppConversationCreate,
    WhatsAppConversationInDB,
    WhatsAppConversationUpdate,
    WhatsAppConversationMessageCreate,
    WhatsAppConversationMessageInDB,
    WhatsAppConversationNoteCreate,
    WhatsAppConversationNoteInDB,
)
from app.modules.organizations.crud import get_user_organizations

router = APIRouter()


async def _get_org_id(current_user, db: AsyncSession) -> int:
    """Helper: return the first org_id for the current user."""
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

@router.get("/stats", response_model=WhatsAppStats)
async def whatsapp_stats(
    current_user=Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(current_user, db)
    return await crud.get_stats(db, org_id)


# ── Contacts ─────────────────────────────────────────────────────────────────

@router.get("/contacts", response_model=list[WhatsAppContactInDB])
async def list_contacts(
    skip: int = 0,
    limit: int = 100,
    current_user=Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(current_user, db)
    return await crud.list_contacts(db, org_id, skip=skip, limit=limit)


@router.post("/contacts", response_model=WhatsAppContactInDB, status_code=status.HTTP_201_CREATED)
async def create_contact(
    contact_in: WhatsAppContactCreate,
    current_user=Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(current_user, db)
    contact = await crud.create_contact(db, org_id, contact_in)
    await db.commit()
    await db.refresh(contact)
    return contact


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

@router.get("/templates", response_model=list[WhatsAppTemplateInDB])
async def list_templates(
    current_user=Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(current_user, db)
    return await crud.list_templates(db, org_id)


@router.post("/templates", response_model=WhatsAppTemplateInDB, status_code=status.HTTP_201_CREATED)
async def create_template(
    template_in: WhatsAppTemplateCreate,
    current_user=Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(current_user, db)
    tpl = await crud.create_template(db, org_id, template_in)
    await db.commit()
    await db.refresh(tpl)
    return tpl


# ── Broadcasts ───────────────────────────────────────────────────────────────

@router.get("/broadcasts", response_model=list[WhatsAppBroadcastInDB])
async def list_broadcasts(
    skip: int = 0,
    limit: int = 50,
    current_user=Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(current_user, db)
    return await crud.list_broadcasts(db, org_id, skip=skip, limit=limit)


@router.post("/broadcasts", response_model=WhatsAppBroadcastInDB, status_code=status.HTTP_201_CREATED)
async def create_broadcast(
    broadcast_in: WhatsAppBroadcastCreate,
    current_user=Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(current_user, db)
    await _ensure_own(db, WhatsAppTemplate, broadcast_in.template_id, org_id)
    bc = await crud.create_broadcast(db, org_id, broadcast_in)
    await db.commit()
    await db.refresh(bc)
    return bc


@router.get("/broadcasts/{broadcast_id}", response_model=WhatsAppBroadcastInDB)
async def get_broadcast(
    broadcast_id: int,
    current_user=Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(current_user, db)
    bc = await crud.get_broadcast(db, org_id, broadcast_id)
    if not bc:
        raise HTTPException(status_code=404, detail="Broadcast not found")
    return bc


# â”€â”€ Conversations â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

@router.get("/conversations", response_model=list[WhatsAppConversationInDB])
async def list_conversations(
    skip: int = 0,
    limit: int = 50,
    current_user=Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(current_user, db)
    return await crud.list_conversations(db, org_id, skip=skip, limit=limit)


@router.post("/conversations", response_model=WhatsAppConversationInDB, status_code=status.HTTP_201_CREATED)
async def create_conversation(
    conversation_in: WhatsAppConversationCreate,
    current_user=Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(current_user, db)
    await _ensure_own(db, WhatsAppContact, conversation_in.contact_id, org_id)
    conversation = await crud.create_conversation(db, org_id, conversation_in)
    await db.commit()
    await db.refresh(conversation)
    return conversation


@router.get("/conversations/{conversation_id}", response_model=WhatsAppConversationInDB)
async def get_conversation(
    conversation_id: int,
    current_user=Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(current_user, db)
    conversation = await crud.get_conversation(db, org_id, conversation_id)
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conversation


@router.patch("/conversations/{conversation_id}", response_model=WhatsAppConversationInDB)
async def update_conversation(
    conversation_id: int,
    conversation_in: WhatsAppConversationUpdate,
    current_user=Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(current_user, db)
    conversation = await crud.update_conversation(db, org_id, conversation_id, conversation_in)
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    await db.commit()
    await db.refresh(conversation)
    return conversation


@router.get("/conversations/{conversation_id}/messages", response_model=list[WhatsAppConversationMessageInDB])
async def list_conversation_messages(
    conversation_id: int,
    skip: int = 0,
    limit: int = 100,
    current_user=Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(current_user, db)
    return await crud.list_messages(db, org_id, conversation_id, skip=skip, limit=limit)


@router.post("/conversations/{conversation_id}/messages", response_model=WhatsAppConversationMessageInDB, status_code=status.HTTP_201_CREATED)
async def create_conversation_message(
    conversation_id: int,
    message_in: WhatsAppConversationMessageCreate,
    current_user=Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(current_user, db)
    await _ensure_own(db, WhatsAppConversation, conversation_id, org_id)
    message = await crud.create_message(db, org_id, message_in.model_copy(update={"conversation_id": conversation_id}))
    await db.commit()
    await db.refresh(message)
    return message


@router.post("/conversations/{conversation_id}/notes", response_model=WhatsAppConversationNoteInDB, status_code=status.HTTP_201_CREATED)
async def create_conversation_note(
    conversation_id: int,
    note_in: WhatsAppConversationNoteCreate,
    current_user=Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(current_user, db)
    await _ensure_own(db, WhatsAppConversation, conversation_id, org_id)
    note = await crud.add_note(db, org_id, note_in.model_copy(update={"conversation_id": conversation_id}))
    await db.commit()
    await db.refresh(note)
    return note
