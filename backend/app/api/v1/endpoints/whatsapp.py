from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.config import get_settings
from app.database import get_db
from app.core.dependencies import (
    current_org, get_current_active_user, get_membership, marketing_access, member_permissions, org_with,
)
from app.modules.billing.entitlements import contact_room, message_room
from app.modules.identity.crud import create_audit_log
from app.modules.whatsapp import channel, crud, dashboard
from app.modules.whatsapp.models import WhatsAppContact, WhatsAppTemplate
from app.modules.whatsapp.schemas import (
    AccountIn, BroadcastSend, ConversationOut, MessageIn, MessageOut, PinIn, WhatsAppBroadcastCreate, WhatsAppBroadcastInDB,
    WhatsAppContactCreate, WhatsAppContactInDB, WhatsAppConversationCreate, WhatsAppConversationNoteCreate,
    WhatsAppConversationNoteInDB, WhatsAppConversationUpdate, WhatsAppStats, WhatsAppTemplateCreate, WhatsAppTemplateInDB,
)

router = APIRouter(dependencies=[Depends(marketing_access)])


async def _get_org_id(current_user, db: AsyncSession) -> int:
    return await current_org(db, current_user)


async def _ensure_own(db: AsyncSession, model, row_id: int | None, org_id: int) -> None:
    """Reject ids that belong to another organization."""
    if row_id is None:
        return
    row = await db.get(model, row_id)
    if row is None or row.org_id != org_id:
        raise HTTPException(status_code=404, detail=f"{model.__name__.removeprefix('Email').removeprefix('WhatsApp')} not found")


SeeWork, ChangeWork = Depends(org_with("campaigns.read")), Depends(org_with("campaigns.write"))
Connect = Depends(org_with("modules.manage"))
Me, Db = Depends(get_current_active_user), Depends(get_db)


# ── The connected number ─────────────────────────────────────────────────────

@router.get("/account")
async def get_account(org_id: int = SeeWork, user=Me, db: AsyncSession = Db):
    """The access token is never part of any answer."""
    member = await get_membership(db, org_id, user.id)
    settings = get_settings()
    ready = channel.configured()
    return {
        "account": channel.account_facts(await channel.account_of(db, org_id)),
        "ready": ready,
        "may_connect": user.is_superuser or (member is not None and "modules.manage" in await member_permissions(db, member)),
        "one_click": {
            "app_id": settings.META_APP_ID, "config_id": settings.WHATSAPP_CONFIG_ID, "version": settings.META_GRAPH_VERSION,
        } if ready and settings.WHATSAPP_CONFIG_ID else None,
        "messages_left": await message_room(db, org_id),
    }


async def _note(db: AsyncSession, user, org_id: int, action: str, description: str) -> None:
    await create_audit_log(
        db, user_id=user.id, org_id=org_id, action=action, resource_type="whatsapp", description=description,
    )
    await db.commit()


@router.post("/account")
async def connect_account(data: AccountIn, org_id: int = Connect, user=Me, db: AsyncSession = Db):
    account = await channel.connect(
        db, org_id, user.id, data.waba_id, data.phone_number_id, code=data.code, token=data.token,
    )
    await _note(db, user, org_id, "whatsapp.connect", "Connected a WhatsApp number")
    return channel.account_facts(account)


@router.post("/account/register")
async def register_account(data: PinIn, org_id: int = Connect, user=Me, db: AsyncSession = Db):
    account = await channel.register(db, org_id, data.pin)
    await _note(db, user, org_id, "whatsapp.register", "Registered the WhatsApp number")
    return channel.account_facts(account)


@router.post("/account/refresh")
async def refresh_account(org_id: int = ChangeWork, db: AsyncSession = Db):
    account = await channel.refresh(db, org_id)
    await db.commit()
    return channel.account_facts(account)


@router.delete("/account", status_code=status.HTTP_204_NO_CONTENT)
async def disconnect_account(org_id: int = Connect, user=Me, db: AsyncSession = Db):
    await channel.disconnect(db, org_id)
    await _note(db, user, org_id, "whatsapp.disconnect", "Disconnected the WhatsApp number")


# ── Stats ─────────────────────────────────────────────────────────────────────

@router.get("/stats", response_model=WhatsAppStats)
async def whatsapp_stats(
    current_user=Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await _get_org_id(current_user, db)
    return await crud.get_stats(db, org_id)


@router.get("/dashboard")
async def whatsapp_dashboard(current_user=Depends(get_current_active_user), db: AsyncSession = Depends(get_db)):
    """Everything on the overview. The activity list needs the right to see the activity log."""
    org_id = await _get_org_id(current_user, db)
    member = await get_membership(db, org_id, current_user.id)
    may_see = current_user.is_superuser or (member is not None and "audit.read" in await member_permissions(db, member))
    return await dashboard.dashboard(db, org_id, may_see)


# ── Contacts ─────────────────────────────────────────────────────────────────

@router.get("/contacts", response_model=list[WhatsAppContactInDB])
async def list_contacts(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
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
    if await contact_room(db, org_id) < 1:
        raise HTTPException(status_code=402, detail="Your plan has no room for more contacts. Upgrade the plan to add more.")
    if await crud.has_phone(db, org_id, contact_in.phone):
        raise HTTPException(status_code=409, detail="This number is already in your contacts.")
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


@router.post("/contacts/{contact_id}/agree", response_model=WhatsAppContactInDB)
async def note_consent(
    contact_id: int, org_id: int = Depends(org_with("contacts.write")), user=Me, db: AsyncSession = Db,
):
    """The person said yes, for example on paper or by phone. A stop can only be undone by the person."""
    await _ensure_own(db, WhatsAppContact, contact_id, org_id)
    contact = await db.get(WhatsAppContact, contact_id)
    if await channel.stopped(db, contact):
        raise HTTPException(409, "This person asked to stop. Only they can undo it, by sending START on WhatsApp.")
    contact.opt_in = True
    await _note(db, user, org_id, "whatsapp.consent", f"Noted consent of contact {contact.id}")
    await db.refresh(contact)
    return contact


@router.post("/templates", response_model=WhatsAppTemplateInDB, status_code=status.HTTP_201_CREATED)
async def create_template(data: WhatsAppTemplateCreate, org_id: int = ChangeWork, db: AsyncSession = Db):
    template = await crud.create_template(db, org_id, data)
    await db.commit()
    await db.refresh(template)
    return template


@router.post("/templates/sync")
async def sync_templates(org_id: int = ChangeWork, db: AsyncSession = Db):
    number = await channel.sync_templates(db, org_id)
    await db.commit()
    return {"templates": number}


async def _own_template(db: AsyncSession, org_id: int, template_id: int) -> WhatsAppTemplate:
    await _ensure_own(db, WhatsAppTemplate, template_id, org_id)
    return await db.get(WhatsAppTemplate, template_id)


@router.post("/templates/{template_id}/submit", response_model=WhatsAppTemplateInDB)
async def submit_template(template_id: int, org_id: int = ChangeWork, db: AsyncSession = Db):
    template = await _own_template(db, org_id, template_id)
    await channel.submit_template(db, org_id, template)
    await db.commit()
    await db.refresh(template)
    return template


@router.delete("/templates/{template_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_template(template_id: int, org_id: int = ChangeWork, db: AsyncSession = Db):
    template = await _own_template(db, org_id, template_id)
    if template.status not in ("DRAFT", "DELETED"):
        raise HTTPException(409, "Delete this template in WhatsApp Manager, then press Sync.")
    await db.delete(template)
    await db.commit()


# ── Broadcasts ───────────────────────────────────────────────────────────────

@router.get("/broadcasts", response_model=list[WhatsAppBroadcastInDB])
async def list_broadcasts(
    skip: int = Query(0, ge=0), limit: int = Query(50, ge=1, le=200), org_id: int = SeeWork, db: AsyncSession = Db,
):
    return await crud.list_broadcasts(db, org_id, skip=skip, limit=limit)


@router.post("/broadcasts", response_model=WhatsAppBroadcastInDB, status_code=status.HTTP_201_CREATED)
async def create_broadcast(data: WhatsAppBroadcastCreate, org_id: int = ChangeWork, db: AsyncSession = Db):
    await _ensure_own(db, WhatsAppTemplate, data.template_id, org_id)
    await channel.ensure_own_group(db, org_id, data.group_id)
    broadcast = await crud.create_broadcast(db, org_id, data)
    await db.commit()
    await db.refresh(broadcast)
    return broadcast


async def _own_broadcast(db: AsyncSession, org_id: int, broadcast_id: int):
    broadcast = await crud.get_broadcast(db, org_id, broadcast_id)
    if broadcast is None:
        raise HTTPException(status_code=404, detail="Broadcast not found")
    return broadcast


@router.get("/broadcasts/{broadcast_id}", response_model=WhatsAppBroadcastInDB)
async def get_broadcast(broadcast_id: int, org_id: int = SeeWork, db: AsyncSession = Db):
    return await _own_broadcast(db, org_id, broadcast_id)


@router.get("/broadcasts/{broadcast_id}/check")
async def check_broadcast(broadcast_id: int, org_id: int = SeeWork, db: AsyncSession = Db):
    """How many people would get it, and what stands in the way."""
    return await channel.broadcast_check(db, await _own_broadcast(db, org_id, broadcast_id))


@router.post("/broadcasts/{broadcast_id}/send", response_model=WhatsAppBroadcastInDB)
async def send_broadcast(broadcast_id: int, data: BroadcastSend, org_id: int = ChangeWork, user=Me, db: AsyncSession = Db):
    broadcast = await channel.send_broadcast(db, org_id, broadcast_id, data.values, data.no_name, data.at)
    await _note(db, user, org_id, "whatsapp.broadcast", f"Sent the broadcast {broadcast.name}")
    await db.refresh(broadcast)
    return broadcast


@router.post("/broadcasts/{broadcast_id}/resume", response_model=WhatsAppBroadcastInDB)
async def resume_broadcast(broadcast_id: int, org_id: int = ChangeWork, db: AsyncSession = Db):
    broadcast = await channel.resume_broadcast(db, org_id, broadcast_id)
    await db.commit()
    await db.refresh(broadcast)
    return broadcast


@router.post("/broadcasts/{broadcast_id}/stop", response_model=WhatsAppBroadcastInDB)
async def stop_broadcast(broadcast_id: int, org_id: int = ChangeWork, db: AsyncSession = Db):
    broadcast = await channel.stop_broadcast(db, org_id, broadcast_id)
    await db.commit()
    await db.refresh(broadcast)
    return broadcast


# ── Chats ────────────────────────────────────────────────────────────────────

async def _own_chat(db: AsyncSession, org_id: int, conversation_id: int):
    chat = await crud.get_conversation(db, org_id, conversation_id)
    if chat is None:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return chat


@router.get("/conversations", response_model=list[ConversationOut])
async def list_conversations(
    q: str = Query("", max_length=100), only: Literal["OPEN", "ASSIGNED", "CLOSED"] | None = None,
    skip: int = Query(0, ge=0), limit: int = Query(50, ge=1, le=200), org_id: int = SeeWork, db: AsyncSession = Db,
):
    return await channel.inbox(db, org_id, q.strip(), only, skip, limit)


@router.post("/conversations", response_model=ConversationOut, status_code=status.HTTP_201_CREATED)
async def open_conversation(data: WhatsAppConversationCreate, org_id: int = ChangeWork, db: AsyncSession = Db):
    await _ensure_own(db, WhatsAppContact, data.contact_id, org_id)
    chat = await crud.conversation_for(db, org_id, data.contact_id)
    await db.commit()
    await db.refresh(chat)
    return channel.chat_facts(chat, await db.get(WhatsAppContact, chat.contact_id))


@router.get("/conversations/{conversation_id}", response_model=ConversationOut)
async def get_conversation(conversation_id: int, org_id: int = SeeWork, db: AsyncSession = Db):
    chat = await _own_chat(db, org_id, conversation_id)
    return channel.chat_facts(chat, await db.get(WhatsAppContact, chat.contact_id))


@router.patch("/conversations/{conversation_id}", response_model=ConversationOut)
async def update_conversation(
    conversation_id: int, data: WhatsAppConversationUpdate, org_id: int = ChangeWork, db: AsyncSession = Db,
):
    chat = await _own_chat(db, org_id, conversation_id)
    changes = data.model_dump(exclude_unset=True)
    if changes.get("assigned_to") and await get_membership(db, org_id, changes["assigned_to"]) is None:
        raise HTTPException(status_code=404, detail="This person is not in your team.")
    for key, value in changes.items():
        if value is not None or key == "assigned_to":
            setattr(chat, key, value)
    await db.commit()
    await db.refresh(chat)
    return channel.chat_facts(chat, await db.get(WhatsAppContact, chat.contact_id))


@router.get("/conversations/{conversation_id}/messages", response_model=list[MessageOut])
async def list_conversation_messages(
    conversation_id: int, limit: int = Query(100, ge=1, le=200), org_id: int = SeeWork, db: AsyncSession = Db,
):
    return await channel.thread(db, await _own_chat(db, org_id, conversation_id), limit)


@router.post("/conversations/{conversation_id}/messages", status_code=status.HTTP_202_ACCEPTED)
async def send_message(conversation_id: int, data: MessageIn, org_id: int = ChangeWork, user=Me, db: AsyncSession = Db):
    """Put the message in the queue. What happened to it shows in the chat a moment later."""
    chat = await _own_chat(db, org_id, conversation_id)
    template = await _own_template(db, org_id, data.template_id) if data.template_id else None
    message = await channel.queue_message(
        db, chat, user.id, data.key, body=data.body, template=template, values=data.values, no_name=data.no_name,
    )
    await db.commit()
    return {"id": f"c{message.id}", "status": message.status}


@router.get("/conversations/{conversation_id}/notes", response_model=list[WhatsAppConversationNoteInDB])
async def list_conversation_notes(conversation_id: int, org_id: int = SeeWork, db: AsyncSession = Db):
    return await crud.list_notes(db, (await _own_chat(db, org_id, conversation_id)).id)


@router.post("/conversations/{conversation_id}/notes", response_model=WhatsAppConversationNoteInDB, status_code=status.HTTP_201_CREATED)
async def create_conversation_note(
    conversation_id: int, data: WhatsAppConversationNoteCreate, org_id: int = ChangeWork, user=Me, db: AsyncSession = Db,
):
    chat = await _own_chat(db, org_id, conversation_id)
    note = await crud.add_note(db, org_id, chat.id, user.id, data.body)
    await db.commit()
    await db.refresh(note)
    return note
