"""The connected number: connecting it, templates, and everything that puts a message in the queue.

Nothing here sends a message. app/workers/whatsapp_sender.py takes waiting rows and sends them.
"""

from __future__ import annotations

import re
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException
from sqlalchemy import case, delete, func, insert, literal, or_, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.secret_box import seal, unseal
from app.integrations import meta
from app.modules.billing.entitlements import give_back_messages, lock_org, message_room, take_messages
from app.modules.crm.models import ContactGroup, ContactGroupMember
from app.modules.whatsapp.models import (
    WhatsAppAccount, WhatsAppBroadcast, WhatsAppContact, WhatsAppConversation, WhatsAppConversationMessage,
    WhatsAppMessage, WhatsAppOptOut, WhatsAppTemplate,
)

WINDOW = timedelta(hours=24)
SCOPES = {"whatsapp_business_messaging", "whatsapp_business_management"}
VARIABLE = re.compile(r"\{\{\s*(\w+)\s*\}\}")
MOST_TEMPLATES = 6000  # Meta's own limit for one account


def now() -> datetime:
    return datetime.now(timezone.utc)


def _refused(exc: meta.MetaError) -> HTTPException:
    """The screens translate the word in ``problem``; Meta's own sentence stays as it is."""
    return HTTPException(502, {"problem": exc.problem, "meta": exc.detail})


async def ask(method: str, path: str, token: str, **more) -> dict:
    """A call to Meta on behalf of a person who is waiting for the answer."""
    try:
        return await meta.call(method, path, token, **more)
    except meta.MetaError as exc:
        raise _refused(exc) from None
    except meta.NoAnswer:
        raise HTTPException(504, {"problem": "no_answer", "meta": ""}) from None


# ── The number ──────────────────────────────────────────────────────────────
def configured() -> bool:
    s = get_settings()
    return bool(s.META_APP_ID and s.META_APP_SECRET and s.WHATSAPP_VERIFY_TOKEN)


async def account_of(db: AsyncSession, org_id: int) -> WhatsAppAccount | None:
    return (await db.execute(select(WhatsAppAccount).where(WhatsAppAccount.org_id == org_id))).scalar_one_or_none()


def token_of(account: WhatsAppAccount) -> str | None:
    return unseal("whatsapp", account.token)


async def _connected(db: AsyncSession, org_id: int) -> tuple[WhatsAppAccount, str]:
    account = await account_of(db, org_id)
    if account is None:
        raise HTTPException(409, "Connect your WhatsApp number first.")
    token = token_of(account)
    if token is None:
        account.status, account.problem = "ERROR", "token"
        await db.commit()
        raise HTTPException(409, "Connect your WhatsApp number again.")
    return account, token


def account_facts(account: WhatsAppAccount | None) -> dict | None:
    if account is None:
        return None
    keys = ("phone", "name", "status", "problem", "quality", "waba_id", "phone_number_id", "templates_synced_at", "created_at")
    return {key: getattr(account, key) for key in keys}


async def _number(waba_id: str, phone_number_id: str, token: str) -> dict:
    """The number, read through its own account: this proves that the token may use both."""
    after = None
    for _ in range(20):
        params = {"fields": "id,display_phone_number,verified_name,quality_rating,status", "limit": 100}
        page = await ask("GET", f"{waba_id}/phone_numbers", token, params=params | ({"after": after} if after else {}))
        for row in page.get("data") or []:
            if str(row.get("id")) == phone_number_id:
                return row
        paging = page.get("paging") or {}
        after = (paging.get("cursors") or {}).get("after") if paging.get("next") else None
        if not after:
            break
    raise HTTPException(422, "This number does not belong to this WhatsApp account. Check both ids.")


def _read_number(account: WhatsAppAccount, row: dict) -> None:
    account.phone = str(row.get("display_phone_number") or "")[:40]
    account.name = str(row.get("verified_name") or "")[:200] or None
    account.quality = str(row.get("quality_rating") or "")[:20] or None
    state = row.get("status")
    if state in ("CONNECTED", "FLAGGED", "RATE_LIMITED"):
        account.status, account.problem = "CONNECTED", None
    elif state in ("BANNED", "RESTRICTED", "DELETED", "MIGRATED"):
        account.status, account.problem = "ERROR", "restricted"
    else:
        account.status, account.problem = "PIN_NEEDED", None


async def connect(
    db: AsyncSession, org_id: int, user_id: int, waba_id: str, phone_number_id: str, *, code: str | None, token: str | None,
) -> WhatsAppAccount:
    if not configured():
        raise HTTPException(503, "WhatsApp is not set up on this server yet.")
    if token is None:
        try:
            token = await meta.token_for_code(code or "")
        except meta.MetaError as exc:
            raise _refused(exc) from None
        except (meta.NoAnswer, KeyError):
            raise HTTPException(504, {"problem": "no_answer", "meta": ""}) from None
    try:
        facts = await meta.token_facts(token)
    except meta.MetaError as exc:
        raise _refused(exc) from None
    except meta.NoAnswer:
        raise HTTPException(504, {"problem": "no_answer", "meta": ""}) from None
    # Messages of another app would never reach us, because Meta signs them for that app.
    if not facts.get("is_valid") or str(facts.get("app_id")) != get_settings().META_APP_ID:
        raise HTTPException(422, "This access token was not made for our Meta app.")
    if not SCOPES <= set(facts.get("scopes") or []):
        raise HTTPException(422, "This access token has no permission to manage and send WhatsApp messages.")
    row = await _number(waba_id, phone_number_id, token)
    await ask("POST", f"{waba_id}/subscribed_apps", token)

    await lock_org(db, org_id)
    other = await db.execute(select(WhatsAppAccount.id).where(
        WhatsAppAccount.phone_number_id == phone_number_id, WhatsAppAccount.org_id != org_id,
    ))
    if other.first():
        raise HTTPException(409, "This number is already connected to another organization.")
    account = await account_of(db, org_id)
    if account is None:
        account = WhatsAppAccount(org_id=org_id)
        db.add(account)
    account.waba_id, account.phone_number_id, account.connected_by = waba_id, phone_number_id, user_id
    account.token = seal("whatsapp", token)
    _read_number(account, row)
    await db.flush()
    return account


async def register(db: AsyncSession, org_id: int, pin: str) -> WhatsAppAccount:
    """New numbers must be registered once. The PIN is passed on and never saved."""
    account, token = await _connected(db, org_id)
    await ask("POST", f"{account.phone_number_id}/register", token, json={"messaging_product": "whatsapp", "pin": pin})
    account.status, account.problem = "CONNECTED", None
    return account


async def refresh(db: AsyncSession, org_id: int) -> WhatsAppAccount:
    account, token = await _connected(db, org_id)
    _read_number(account, await _number(account.waba_id, account.phone_number_id, token))
    return account


async def disconnect(db: AsyncSession, org_id: int) -> None:
    await lock_org(db, org_id)
    account = await account_of(db, org_id)
    if account is None:
        raise HTTPException(404, "Not found")
    shared = (await db.execute(select(func.count()).select_from(WhatsAppAccount).where(
        WhatsAppAccount.waba_id == account.waba_id,
    ))).scalar_one()
    token = token_of(account)
    if token and shared == 1:
        try:
            await meta.call("DELETE", f"{account.waba_id}/subscribed_apps", token)
        except (meta.MetaError, meta.NoAnswer):
            pass  # The token may be gone already. Removing it here is what counts.
    await pause_all(db, org_id, "not_connected")
    await db.delete(account)


async def pause_all(db: AsyncSession, org_id: int, problem: str) -> None:
    await db.execute(update(WhatsAppBroadcast).where(
        WhatsAppBroadcast.org_id == org_id, WhatsAppBroadcast.status == "SENDING",
    ).values(status="PAUSED", problem=problem))


# ── Templates ───────────────────────────────────────────────────────────────
def variables(body: str) -> list[str]:
    """Names of the variables in the order they are first used."""
    return list(dict.fromkeys(VARIABLE.findall(body or "")))


def not_sendable(template: WhatsAppTemplate) -> str | None:
    """A word that says why this template cannot be sent from here, or None."""
    if template.status != "APPROVED":
        return "not_approved"
    if template.category == "AUTHENTICATION":
        return "needs_code"
    for part in template.components or []:
        kind = str(part.get("type", "")).upper()
        if kind == "HEADER" and (part.get("format") != "TEXT" or VARIABLE.search(part.get("text") or "")):
            return "needs_file"
        if kind == "BUTTONS" and any(
            VARIABLE.search(str(b.get("url") or "")) or b.get("type") not in ("QUICK_REPLY", "URL", "PHONE_NUMBER")
            for b in part.get("buttons") or []
        ):
            return "needs_button"
        if kind not in ("HEADER", "BODY", "FOOTER", "BUTTONS"):
            return "needs_more"
    return None


def _clean(value: str) -> str:
    """Meta refuses new lines, tabs and long gaps inside a variable."""
    return " ".join(value.split())


def fill(template: WhatsAppTemplate, values: list[str] | None, name: str | None, no_name: str | None) -> tuple[dict, str]:
    """(what Meta wants, the text as the person will read it)."""
    names = variables(template.body)
    person = _clean(name or "") or _clean(no_name or "") or "-"
    texts = [_clean((value or "").replace("{name}", person))[:1024] or "-" for value in (values or [])]
    named = template.parameter_format == "NAMED" or not all(name.isdigit() for name in names)
    order = names if named else sorted(names, key=int)
    filled = dict(zip(order, texts))
    parts = [{"type": "text", "text": filled[key]} | ({"parameter_name": key} if named else {}) for key in order]
    message = {"name": template.name, "language": {"code": template.language}}
    if parts:
        message["components"] = [{"type": "body", "parameters": parts}]
    return message, VARIABLE.sub(lambda found: filled.get(found[1], found[0]), template.body)


def check_values(template: WhatsAppTemplate, values: list[str]) -> None:
    problem = not_sendable(template)
    if problem:
        raise HTTPException(409, {"problem": problem, "meta": ""})
    names = variables(template.body)
    if len(values) != len(names) or any(not value.strip() for value in values):
        raise HTTPException(422, f"This template needs {len(names)} values.")


async def submit_template(db: AsyncSession, org_id: int, template: WhatsAppTemplate) -> None:
    """Ask Meta to check a template that was written here."""
    account, token = await _connected(db, org_id)
    if template.status != "DRAFT":
        raise HTTPException(409, "This template was already sent to Meta.")
    if template.category == "AUTHENTICATION":
        raise HTTPException(422, "Make templates for login codes in WhatsApp Manager, then press Sync.")
    names = variables(template.body)
    if names != [str(i) for i in range(1, len(names) + 1)]:
        raise HTTPException(422, "Number the variables in order: {{1}}, {{2}}, {{3}}.")
    examples = [_clean(one) for one in template.examples or [] if _clean(one)]
    if len(examples) != len(names):
        raise HTTPException(422, f"Write one example for each variable. This template needs {len(names)}.")
    body: dict = {"type": "BODY", "text": template.body}
    if names:
        body["example"] = {"body_text": [examples]}
    answer = await ask("POST", f"{account.waba_id}/message_templates", token, json={
        "name": template.name, "language": template.language, "category": template.category, "components": [body],
    })
    template.meta_id = str(answer.get("id") or "")[:32] or None
    template.status = str(answer.get("status") or "PENDING")[:20]
    template.category = str(answer.get("category") or template.category)[:20]
    template.components, template.reason = [body], None


def _reason(value) -> str | None:
    text = str(value or "").replace("\x00", "")[:500]
    return None if text in ("", "NONE", "None") else text


async def sync_templates(db: AsyncSession, org_id: int) -> int:
    """Copy every template from Meta, and mark the ones that are gone there."""
    account, token = await _connected(db, org_id)
    found, after = [], None
    for _ in range(MOST_TEMPLATES // 100 + 1):
        params = {"fields": "id,name,status,category,language,components,rejected_reason,parameter_format", "limit": 100}
        page = await ask("GET", f"{account.waba_id}/message_templates", token, params=params | ({"after": after} if after else {}))
        found += page.get("data") or []
        paging = page.get("paging") or {}
        # Only the cursor is used. The ready-made "next" address holds the token and could point anywhere.
        after = (paging.get("cursors") or {}).get("after") if paging.get("next") else None
        if not after:
            break
    await lock_org(db, org_id)
    mine = list((await db.execute(select(WhatsAppTemplate).where(WhatsAppTemplate.org_id == org_id))).scalars())
    by_id = {t.meta_id: t for t in mine if t.meta_id}
    by_name = {(t.name, t.language): t for t in mine if not t.meta_id}
    seen = set()
    for row in found:
        meta_id, name, language = str(row["id"]), str(row["name"]), str(row["language"])
        parts = [part for part in row.get("components") or [] if isinstance(part, dict)]
        text = next((str(p.get("text") or "") for p in parts if str(p.get("type", "")).upper() == "BODY"), "")
        template = by_id.get(meta_id) or by_name.pop((name, language), None)
        if template is None:
            template = WhatsAppTemplate(org_id=org_id)
            db.add(template)
        template.meta_id, template.name, template.language, template.body = meta_id, name, language, text
        template.category, template.status = str(row.get("category")), str(row.get("status"))
        template.components, template.reason = parts, _reason(row.get("rejected_reason"))
        template.parameter_format = str(row.get("parameter_format") or "POSITIONAL").upper()
        seen.add(meta_id)
    for meta_id, template in by_id.items():
        if meta_id not in seen:
            template.status = "DELETED"
    account.templates_synced_at = now()
    await db.flush()
    return len(found)


# ── Consent ─────────────────────────────────────────────────────────────────
async def set_consent(db: AsyncSession, contact: WhatsAppContact, agreed: bool) -> None:
    contact.opt_in = agreed
    places = [one for one in (contact.phone, contact.wa_user_id) if one]
    await db.execute(delete(WhatsAppOptOut).where(
        WhatsAppOptOut.org_id == contact.org_id, WhatsAppOptOut.address.in_(places),
    ))
    if not agreed:
        db.add_all(WhatsAppOptOut(org_id=contact.org_id, address=one) for one in places)


async def stopped(db: AsyncSession, contact: WhatsAppContact) -> bool:
    places = [one for one in (contact.phone, contact.wa_user_id) if one]
    found = await db.execute(select(WhatsAppOptOut.address).where(
        WhatsAppOptOut.org_id == contact.org_id, WhatsAppOptOut.address.in_(places),
    ))
    return found.first() is not None


# ── One message in a chat ───────────────────────────────────────────────────
def window_open(chat: WhatsAppConversation) -> bool:
    return chat.last_inbound_at is not None and chat.last_inbound_at > now() - WINDOW


async def queue_message(
    db: AsyncSession, chat: WhatsAppConversation, user_id: int | None, once_key: str, *,
    body: str | None = None, template: WhatsAppTemplate | None = None, values: list[str] | None = None, no_name: str | None = None,
) -> WhatsAppConversationMessage:
    await lock_org(db, chat.org_id)  # also makes two equal clicks wait for each other
    same = (await db.execute(select(WhatsAppConversationMessage).where(
        WhatsAppConversationMessage.org_id == chat.org_id, WhatsAppConversationMessage.once_key == once_key,
    ))).scalar_one_or_none()
    if same is not None:
        return same
    account = await account_of(db, chat.org_id)
    if account is None or account.status != "CONNECTED":
        raise HTTPException(409, "Connect your WhatsApp number first.")
    contact = await db.get(WhatsAppContact, chat.contact_id)
    ready = None
    if template is not None:
        check_values(template, values or [])
        if not contact.opt_in or await stopped(db, contact):
            raise HTTPException(409, "This person has not agreed to get messages from you.")
        ready, body = fill(template, values, contact.name, no_name)
    elif not window_open(chat):
        raise HTTPException(409, "More than 24 hours have passed since this person wrote. Send an approved template instead.")
    await take_messages(db, chat.org_id, 1)
    message = WhatsAppConversationMessage(
        org_id=chat.org_id, conversation_id=chat.id, direction="OUTBOUND", sender_type="AGENT" if user_id else "BOT",
        body=body, message_type="TEMPLATE" if ready else "TEXT", template=ready, status="QUEUED",
        once_key=once_key, created_by=user_id, sent_at=now(),
    )
    db.add(message)
    chat.last_message_at = now()
    await db.flush()
    return message


# ── Broadcasts ──────────────────────────────────────────────────────────────
def _people(broadcast: WhatsAppBroadcast):
    """Contact ids that may get this broadcast: they agreed, never said stop, and each address counts once."""
    address = func.coalesce(WhatsAppContact.phone, WhatsAppContact.wa_user_id)
    gone = select(WhatsAppOptOut.address).where(WhatsAppOptOut.org_id == broadcast.org_id)
    query = select(func.min(WhatsAppContact.id).label("id")).where(
        WhatsAppContact.org_id == broadcast.org_id, WhatsAppContact.opt_in.is_(True), address.is_not(None),
        or_(WhatsAppContact.phone.is_(None), WhatsAppContact.phone.not_in(gone)),
        or_(WhatsAppContact.wa_user_id.is_(None), WhatsAppContact.wa_user_id.not_in(gone)),
    ).group_by(address)
    if broadcast.audience == "group":
        query = query.where(WhatsAppContact.id.in_(
            select(ContactGroupMember.contact_id).where(ContactGroupMember.group_id == broadcast.group_id)
        ))
    return query


async def broadcast_check(db: AsyncSession, broadcast: WhatsAppBroadcast) -> dict:
    """What the person must know before pressing send."""
    template = await db.get(WhatsAppTemplate, broadcast.template_id) if broadcast.template_id else None
    account = await account_of(db, broadcast.org_id)
    people = (await db.execute(select(func.count()).select_from(_people(broadcast).subquery()))).scalar_one()
    problem = (
        "not_connected" if account is None or account.status != "CONNECTED"
        else "no_template" if template is None
        else "no_group" if broadcast.audience == "group" and broadcast.group_id is None
        else not_sendable(template)
    )
    return {
        "people": people, "left": await message_room(db, broadcast.org_id), "problem": problem,
        "body": template.body if template else "", "variables": variables(template.body) if template else [],
        "category": template.category if template else None,
    }


async def locked_broadcast(db: AsyncSession, org_id: int, broadcast_id: int) -> WhatsAppBroadcast:
    await lock_org(db, org_id)
    found = await db.execute(
        select(WhatsAppBroadcast).where(WhatsAppBroadcast.id == broadcast_id, WhatsAppBroadcast.org_id == org_id)
        .with_for_update().execution_options(populate_existing=True)
    )
    broadcast = found.scalar_one_or_none()
    if broadcast is None:
        raise HTTPException(404, "Broadcast not found")
    return broadcast


async def launch(db: AsyncSession, broadcast: WhatsAppBroadcast) -> None:
    """Write one waiting row for each person and count them against the plan, all or nothing."""
    check = await broadcast_check(db, broadcast)
    if check["problem"]:
        raise HTTPException(409, {"problem": check["problem"], "meta": ""})
    template = await db.get(WhatsAppTemplate, broadcast.template_id)
    check_values(template, broadcast.values or [])
    chosen = _people(broadcast).subquery()
    added = await db.execute(insert(WhatsAppMessage).from_select(
        ["broadcast_id", "contact_id", "direction", "status"],
        select(literal(broadcast.id), chosen.c.id, literal("outbound"), literal("PENDING")).order_by(chosen.c.id),
    ))
    if not added.rowcount:
        raise HTTPException(409, "Nobody in this group agreed to get messages.")
    await take_messages(db, broadcast.org_id, added.rowcount)
    broadcast.total_recipients, broadcast.status, broadcast.sent_at, broadcast.problem = added.rowcount, "SENDING", now(), None


async def send_broadcast(
    db: AsyncSession, org_id: int, broadcast_id: int, values: list[str], no_name: str | None, at: datetime | None,
) -> WhatsAppBroadcast:
    broadcast = await locked_broadcast(db, org_id, broadcast_id)
    if broadcast.status not in ("DRAFT", "SCHEDULED", "FAILED") or broadcast.total_recipients:
        raise HTTPException(409, "This broadcast was already sent.")
    broadcast.values, broadcast.no_name, broadcast.scheduled_at = values, no_name, at
    if at is not None and at > now():
        check = await broadcast_check(db, broadcast)
        if check["problem"]:
            raise HTTPException(409, {"problem": check["problem"], "meta": ""})
        check_values(await db.get(WhatsAppTemplate, broadcast.template_id), values)
        broadcast.status, broadcast.problem = "SCHEDULED", None
    else:
        await launch(db, broadcast)
    await db.flush()
    return broadcast


async def resume_broadcast(db: AsyncSession, org_id: int, broadcast_id: int) -> WhatsAppBroadcast:
    broadcast = await locked_broadcast(db, org_id, broadcast_id)
    if broadcast.status != "PAUSED":
        raise HTTPException(409, "This broadcast is not paused.")
    problem = (await broadcast_check(db, broadcast))["problem"]
    if problem:
        raise HTTPException(409, {"problem": problem, "meta": ""})
    if broadcast.problem == "many_failed":
        broadcast.checked = True
    broadcast.status, broadcast.problem = "SENDING", None
    return broadcast


async def stop_broadcast(db: AsyncSession, org_id: int, broadcast_id: int) -> WhatsAppBroadcast:
    """Messages that left already cannot be called back. The rest is cancelled and does not count."""
    broadcast = await locked_broadcast(db, org_id, broadcast_id)
    if broadcast.status not in ("SCHEDULED", "SENDING", "PAUSED"):
        raise HTTPException(409, "This broadcast is not running.")
    cancelled = (await db.execute(update(WhatsAppMessage).where(
        WhatsAppMessage.broadcast_id == broadcast.id, WhatsAppMessage.status == "PENDING",
    ).values(status="CANCELLED"))).rowcount
    broadcast.status, broadcast.problem = "CANCELLED", None
    broadcast.total_recipients -= cancelled
    await give_back_messages(db, org_id, cancelled)
    return broadcast


async def ensure_own_group(db: AsyncSession, org_id: int, group_id: int | None) -> None:
    if group_id is None:
        return
    found = await db.execute(select(ContactGroup.id).where(ContactGroup.id == group_id, ContactGroup.org_id == org_id))
    if not found.first():
        raise HTTPException(404, "Group not found")


# ── What happened to a message ──────────────────────────────────────────────
COUNTS = {"SENT": (1, 0, 0, 0), "DELIVERED": (1, 1, 0, 0), "READ": (1, 1, 1, 0), "FAILED": (0, 0, 0, 1)}
RANK = {"SENT": 1, "DELIVERED": 2, "READ": 3}
FIRST, TOO_MANY = 100, 5


async def set_status(db: AsyncSession, message, status: str, problem: str | None = None) -> bool:
    """Move a locked message forward. A late or repeated notice changes nothing. True when it moved."""
    old = message.status
    if status == "FAILED":
        if old in ("FAILED", "DELIVERED", "READ", "CANCELLED", "SKIPPED"):
            return False
    elif old == "FAILED" and message.problem != "no_answer":
        return False  # Meta said it failed. Only our own guess after a lost answer may be corrected.
    elif RANK[status] <= RANK.get(old, 0):
        return False
    message.status, message.problem = status, problem
    broadcast_id = getattr(message, "broadcast_id", None)
    if broadcast_id is None:
        return True
    before, after = COUNTS.get(old, (0, 0, 0, 0)), COUNTS[status]
    b = WhatsAppBroadcast
    columns = (b.sent_count, b.delivered_count, b.read_count, b.failed_count)
    await db.execute(update(b).where(b.id == broadcast_id).values(
        {column: column + new - was for column, was, new in zip(columns, before, after)}
    ))
    if status == "FAILED":
        done = b.sent_count + b.failed_count
        await db.execute(update(b).where(
            b.id == broadcast_id, b.status == "SENDING", b.checked.is_(False), b.failed_count >= TOO_MANY, done <= FIRST,
        ).values(status="PAUSED", problem="many_failed"))
    return True


async def inbox(db: AsyncSession, org_id: int, search: str, only: str | None, skip: int, limit: int) -> list[dict]:
    c, p, m = WhatsAppConversation, WhatsAppContact, WhatsAppConversationMessage
    last = select(m.id).where(m.conversation_id == c.id).order_by(m.id.desc()).limit(1).correlate(c).scalar_subquery()
    query = (
        select(c, p, m).join(p, p.id == c.contact_id).outerjoin(m, m.id == last)
        .where(c.org_id == org_id)
        .order_by(case((c.is_pinned.is_(True), 0), else_=1), c.last_message_at.desc().nullslast(), c.id.desc())
        .offset(skip).limit(limit)
    )
    if only:
        query = query.where(c.status == only)
    if search:
        query = query.where(or_(p.name.icontains(search, autoescape=True), p.phone.icontains(search, autoescape=True)))
    return [chat_facts(chat, person, message) for chat, person, message in await db.execute(query)]


def chat_facts(chat: WhatsAppConversation, person: WhatsAppContact, last: WhatsAppConversationMessage | None = None) -> dict:
    keys = ("id", "org_id", "contact_id", "status", "assigned_to", "unread_count", "is_pinned", "is_muted", "is_archived",
            "last_message_at", "created_at")
    return {key: getattr(chat, key) for key in keys} | {
        "name": person.name, "phone": person.phone, "opt_in": person.opt_in,
        "open_until": chat.last_inbound_at + WINDOW if chat.last_inbound_at else None,
        "last": {"body": last.body, "type": last.message_type, "mine": last.direction == "OUTBOUND"} if last else None,
    }


async def thread(db: AsyncSession, chat: WhatsAppConversation, limit: int) -> list[dict]:
    """The newest messages, oldest first, with the broadcasts this person got in between."""
    m, b = WhatsAppConversationMessage, WhatsAppMessage
    chats = (await db.execute(
        select(m).where(m.conversation_id == chat.id, m.org_id == chat.org_id).order_by(m.id.desc()).limit(limit)
    )).scalars()
    bulk = (await db.execute(
        select(b).where(b.contact_id == chat.contact_id, b.body.is_not(None)).order_by(b.id.desc()).limit(limit)
    )).scalars()
    rows = [{
        "id": f"c{x.id}", "sender": "customer" if x.direction == "INBOUND" else "bot" if x.sender_type == "BOT" else "team",
        "type": x.message_type, "body": x.body, "status": x.status, "problem": x.problem, "at": x.sent_at or x.created_at,
    } for x in chats] + [{
        "id": f"b{x.id}", "sender": "broadcast", "type": "TEMPLATE", "body": x.body, "status": x.status, "problem": x.problem,
        "at": x.sent_at or x.created_at,
    } for x in bulk]
    return sorted(rows, key=lambda row: row["at"])[-limit:]
