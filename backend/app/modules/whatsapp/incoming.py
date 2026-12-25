"""What Meta tells us: new messages, what happened to ours, templates, and people who want no more offers.

The signature was checked before this. Meta repeats notices and mixes their order, so handling one twice must change nothing.
"""

from __future__ import annotations

import logging
from datetime import datetime, timedelta, timezone

from sqlalchemy import func, or_, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.integrations import meta
from app.modules.billing.entitlements import give_back_messages, lock_org, message_room, take_messages
from app.modules.crm.crud import answer_for
from app.modules.whatsapp.channel import now, pause_all, set_consent, set_status, stopped
from app.modules.whatsapp.models import (
    WhatsAppAccount, WhatsAppContact, WhatsAppConversation, WhatsAppConversationMessage, WhatsAppMessage, WhatsAppTemplate,
)

logger = logging.getLogger(__name__)

STOP = {"stop", "unsubscribe", "stop promotions", "बंद", "बंद करा", "बंद करो", "थांबवा", "थांबा", "रोको"}
START = {"start", "सुरू", "सुरू करा", "शुरू", "शुरू करो"}
STATUS = {"sent": "SENT", "delivered": "DELIVERED", "read": "READ", "played": "READ", "failed": "FAILED"}
TEMPLATE_EVENTS = {
    "APPROVED": "APPROVED", "REINSTATED": "APPROVED", "UNARCHIVED": "APPROVED", "REJECTED": "REJECTED", "PENDING": "PENDING",
    "PAUSED": "PAUSED", "DISABLED": "DISABLED", "ARCHIVED": "ARCHIVED", "DELETED": "DELETED", "PENDING_DELETION": "DELETED",
}
LOST = {"ACCOUNT_DELETED", "PARTNER_REMOVED", "PARTNER_APP_UNINSTALLED"}
FRESH = timedelta(hours=1)  # an answer to an older message would only confuse
MOST_BOT_ANSWERS = 5  # in one chat within an hour, so that two robots never talk to each other for ever


def _text(value, longest: int) -> str | None:
    """Postgres cannot store the zero character."""
    text = str(value).replace("\x00", "").strip()[:longest] if value is not None else ""
    return text or None


def _when(value) -> datetime:
    return min(datetime.fromtimestamp(int(value), timezone.utc), now())


def _phone(wa_id) -> str | None:
    digits = str(wa_id or "")
    return f"+{digits}" if digits.isascii() and digits.isdigit() and 7 < len(digits) < 16 else None


async def receive(db: AsyncSession, data: dict) -> None:
    """Every item is saved by itself, so one odd item cannot lose the others. Database trouble goes up: Meta tries again."""
    for entry in data.get("entry") or []:
        waba_id = str(entry.get("id"))
        for change in entry.get("changes") or []:
            field, value = change.get("field"), change.get("value") or {}
            if field in ("messages", "user_preferences"):
                account = await _account(db, value)
                if account is None:
                    continue  # a number that was disconnected here
                org_id = account.org_id
                names = {
                    key: (one.get("profile") or {}).get("name")
                    for one in value.get("contacts") or [] for key in (one.get("wa_id"), one.get("user_id")) if key
                }
                for item in value.get("messages") or []:
                    await _safely(db, field, _message(db, org_id, item, names))
                for item in value.get("statuses") or []:
                    await _safely(db, "statuses", _status(db, org_id, item))
                for item in value.get("user_preferences") or []:
                    await _safely(db, field, _preference(db, org_id, item, names))
            elif field == "message_template_status_update":
                await _safely(db, field, _template(db, waba_id, value))
            elif field == "template_category_update":
                await _safely(db, field, _category(db, waba_id, value))
            elif field == "account_update":
                await _safely(db, field, _account_update(db, waba_id, value))


async def _safely(db: AsyncSession, what: str, work) -> None:
    try:
        await work
        await db.commit()
    except (KeyError, TypeError, ValueError, AttributeError, OverflowError, OSError) as exc:
        await db.rollback()
        logger.warning("Skipped a WhatsApp notice of kind %s that could not be read: %s", what, type(exc).__name__)


async def _account(db: AsyncSession, value: dict) -> WhatsAppAccount | None:
    number = str((value.get("metadata") or {}).get("phone_number_id") or "")
    return (await db.execute(select(WhatsAppAccount).where(WhatsAppAccount.phone_number_id == number))).scalar_one_or_none()


# ── People ──────────────────────────────────────────────────────────────────
async def _person(db: AsyncSession, org_id: int, wa_id, user_id, names: dict) -> WhatsAppContact:
    """The contact with this number or WhatsApp id. A person who writes is added even when the plan is full."""
    phone, user_id = _phone(wa_id), _text(user_id, 140)
    if phone is None and user_id is None:
        raise ValueError("nobody")
    found = (await db.execute(select(WhatsAppContact).where(
        WhatsAppContact.org_id == org_id,
        or_(
            WhatsAppContact.phone == phone if phone else False,
            WhatsAppContact.wa_user_id == user_id if user_id else False,
        ),
    ).order_by(WhatsAppContact.wa_user_id.is_(None), WhatsAppContact.id))).scalars().all()
    if found:
        person = found[0]
        if person.phone is None and phone:
            person.phone = phone
        if user_id and all(one.wa_user_id != user_id for one in found):
            person.wa_user_id = user_id
    else:
        # Writing to a business is not the same as agreeing to get offers.
        person = WhatsAppContact(org_id=org_id, phone=phone, wa_user_id=user_id, opt_in=False)
        db.add(person)
    if not person.name:
        person.name = _text(names.get(wa_id) or names.get(user_id), 200)
    await db.flush()
    return person


async def _changed_identity(db: AsyncSession, org_id: int, item: dict) -> None:
    """The person has a new number, so both the number and the WhatsApp id are new."""
    system = item.get("system") or {}
    old_phone, old_user = _phone(item.get("from")), system.get("previous_user_id") or item.get("from_user_id")
    new_phone, new_user = _phone(system.get("wa_id")), _text(system.get("user_id"), 140)
    if not (new_phone or new_user):
        return
    same = [WhatsAppContact.phone == old_phone] if old_phone else []
    same += [WhatsAppContact.wa_user_id == str(old_user)] if old_user else []
    if not same:
        return
    person = (await db.execute(
        select(WhatsAppContact).where(WhatsAppContact.org_id == org_id, or_(*same)).order_by(WhatsAppContact.id).limit(1)
    )).scalar_one_or_none()
    taken = (await db.execute(select(WhatsAppContact.id).where(
        WhatsAppContact.org_id == org_id, WhatsAppContact.id != (person.id if person else 0),
        or_(WhatsAppContact.phone == new_phone if new_phone else False, WhatsAppContact.wa_user_id == new_user if new_user else False),
    ))).first()
    if person is None or taken:
        return
    said_stop = await stopped(db, person)
    person.phone, person.wa_user_id = new_phone, new_user or person.wa_user_id
    if said_stop:
        await set_consent(db, person, False)


async def _preference(db: AsyncSession, org_id: int, item: dict, names: dict) -> None:
    """The person used "stop" or "resume" for offers inside WhatsApp."""
    if item.get("category") == "marketing_messages" and item.get("value") in ("stop", "resume"):
        await lock_org(db, org_id)
        await set_consent(db, await _person(db, org_id, item.get("wa_id"), item.get("user_id"), names), item["value"] == "resume")


# ── A new message ───────────────────────────────────────────────────────────
def _content(item: dict) -> tuple[str, str | None]:
    """(kind, text). Files are not fetched yet, so only their caption is kept."""
    kind = str(item.get("type") or "unsupported")
    part = item.get(kind) or {}
    if kind == "text":
        return "TEXT", _text(part.get("body"), 5000)
    if kind == "button":
        return "TEXT", _text(part.get("text"), 5000)
    if kind == "interactive":
        chosen = part.get("button_reply") or part.get("list_reply") or {}
        return "TEXT", _text(chosen.get("title"), 5000)
    if kind == "reaction":
        return "REACTION", _text(part.get("emoji"), 20)
    if kind == "location":
        return "LOCATION", _text(part.get("name") or part.get("address"), 500)
    if kind in ("image", "video", "audio", "document", "sticker"):
        return kind.upper(), _text(part.get("caption") or part.get("filename"), 5000)
    return "CONTACTS" if kind == "contacts" else "UNSUPPORTED", None


async def _message(db: AsyncSession, org_id: int, item: dict, names: dict) -> None:
    wamid = str(item["id"])[:250]
    await lock_org(db, org_id)  # the same notice may arrive twice at the same moment
    if (await db.execute(select(WhatsAppConversationMessage.id).where(
        WhatsAppConversationMessage.external_message_id == wamid,
    ))).first():
        return
    if item.get("group_id"):
        return
    if item.get("type") == "system":
        await _changed_identity(db, org_id, item)
        return
    at = _when(item["timestamp"])
    kind, body = _content(item)
    person = await _person(db, org_id, item.get("from"), item.get("from_user_id"), names)
    chat = (await db.execute(select(WhatsAppConversation).where(
        WhatsAppConversation.org_id == org_id, WhatsAppConversation.contact_id == person.id,
    ).order_by(WhatsAppConversation.id.desc()).limit(1))).scalar_one_or_none()
    if chat is None:
        chat = WhatsAppConversation(org_id=org_id, contact_id=person.id, status="OPEN", unread_count=0)
        db.add(chat)
        await db.flush()
    if chat.status in ("CLOSED", "ARCHIVED"):
        chat.status, chat.is_archived = "OPEN", False
    chat.unread_count += 1
    chat.last_inbound_at = max(chat.last_inbound_at or at, at)
    chat.last_message_at = max(chat.last_message_at or at, at)
    db.add(WhatsAppConversationMessage(
        org_id=org_id, conversation_id=chat.id, direction="INBOUND", sender_type="CUSTOMER", body=body, message_type=kind,
        status="READ", external_message_id=wamid, sent_at=at,
    ))
    if kind != "TEXT" or not body:
        return
    said = " ".join(body.lower().strip(" .!").split())
    if said in STOP or said in START:
        await set_consent(db, person, said in START)
        return
    if at > now() - FRESH and chat.assigned_to is None:
        await _answer(db, org_id, chat, body)


async def _answer(db: AsyncSession, org_id: int, chat: WhatsAppConversation, said: str) -> None:
    """The saved answer for a keyword. Without room in the plan the chat simply waits for a person."""
    rule = await answer_for(db, org_id, said)
    if rule is None:
        return
    recent = (await db.execute(select(func.count()).select_from(WhatsAppConversationMessage).where(
        WhatsAppConversationMessage.conversation_id == chat.id, WhatsAppConversationMessage.sender_type == "BOT",
        WhatsAppConversationMessage.created_at > now() - FRESH,
    ))).scalar_one()
    if recent >= MOST_BOT_ANSWERS or await message_room(db, org_id) < 1:
        return
    await take_messages(db, org_id, 1)
    db.add(WhatsAppConversationMessage(
        org_id=org_id, conversation_id=chat.id, direction="OUTBOUND", sender_type="BOT", body=rule.reply, message_type="TEXT",
        status="QUEUED", sent_at=now(),
    ))


# ── What happened to our messages ───────────────────────────────────────────
async def _status(db: AsyncSession, org_id: int, item: dict) -> None:
    status, wamid = STATUS.get(item.get("status")), str(item["id"])[:250]
    if status is None:
        return
    row = None
    for model, mine in (
        (WhatsAppConversationMessage, WhatsAppConversationMessage.org_id == org_id),
        (WhatsAppMessage, WhatsAppMessage.contact_id.in_(select(WhatsAppContact.id).where(WhatsAppContact.org_id == org_id))),
    ):
        # Our own mark finds the row even when this notice is faster than the answer to our request.
        mark = str(item.get("biz_opaque_callback_data") or "")
        prefix = "c" if model is WhatsAppConversationMessage else "b"
        own_id = int(mark[1:]) if mark[:1] == prefix and mark[1:].isascii() and mark[1:].isdigit() and len(mark) < 11 else None
        match = model.external_message_id == wamid
        if own_id is not None:
            match = or_(match, (model.id == own_id) & model.external_message_id.is_(None))
        row = (await db.execute(select(model).where(mine, match).with_for_update())).scalars().first()
        if row is not None:
            break
    if row is None or (isinstance(row, WhatsAppConversationMessage) and row.direction != "OUTBOUND"):
        return
    row.external_message_id = wamid
    problem = None
    if status == "FAILED":
        error = (item.get("errors") or [{}])[0]
        problem = meta.problem_of(error.get("code"))
    moved = await set_status(db, row, status, problem)
    if not moved or status != "FAILED":
        return
    await give_back_messages(db, org_id, 1)
    if problem == "stopped":
        person = await _person_of(db, row)
        if person is not None:
            await set_consent(db, person, False)


async def _person_of(db: AsyncSession, row) -> WhatsAppContact | None:
    if isinstance(row, WhatsAppMessage):
        return await db.get(WhatsAppContact, row.contact_id)
    chat = await db.get(WhatsAppConversation, row.conversation_id)
    return await db.get(WhatsAppContact, chat.contact_id) if chat else None


# ── Templates and the account ───────────────────────────────────────────────
def _of_account(waba_id: str):
    return select(WhatsAppAccount.org_id).where(WhatsAppAccount.waba_id == waba_id)


async def _template(db: AsyncSession, waba_id: str, value: dict) -> None:
    status = TEMPLATE_EVENTS.get(value.get("event"))
    if status is None:
        return
    why = value.get("rejection_info") or {}
    reason = " ".join(str(one) for one in (why.get("reason"), why.get("recommendation")) if one) or value.get("reason")
    await db.execute(update(WhatsAppTemplate).where(
        WhatsAppTemplate.org_id.in_(_of_account(waba_id)), WhatsAppTemplate.meta_id == str(value["message_template_id"]),
    ).values(status=status, reason=None if reason == "NONE" else _text(reason, 500)))


async def _category(db: AsyncSession, waba_id: str, value: dict) -> None:
    """Meta may decide that a message is an offer after all, which changes its price."""
    if value.get("new_category") in ("MARKETING", "UTILITY", "AUTHENTICATION"):
        await db.execute(update(WhatsAppTemplate).where(
            WhatsAppTemplate.org_id.in_(_of_account(waba_id)), WhatsAppTemplate.meta_id == str(value["message_template_id"]),
        ).values(category=value["new_category"]))


async def _account_update(db: AsyncSession, waba_id: str, value: dict) -> None:
    if value.get("event") in LOST:
        for org_id in (await db.execute(_of_account(waba_id))).scalars().all():
            await pause_all(db, org_id, "token")
        await db.execute(update(WhatsAppAccount).where(WhatsAppAccount.waba_id == waba_id).values(status="ERROR", problem="token"))
