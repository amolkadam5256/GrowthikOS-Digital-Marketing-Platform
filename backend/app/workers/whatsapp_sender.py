"""Sends the WhatsApp messages that are waiting in the database.

Runs inside the API process, or by itself with: python -m app.workers.whatsapp_sender
Several may run at once: each row is picked up by one of them only. A row is marked SENDING before the request
leaves, so a crash can lose the answer but can never send the same message twice.
"""

from __future__ import annotations

import asyncio
import logging
from datetime import timedelta

import httpx
from fastapi import HTTPException
from sqlalchemy import func, select, update

from app.database import async_session
from app.integrations import meta
from app.modules.billing.entitlements import give_back_messages
from app.modules.whatsapp import channel
from app.modules.whatsapp.channel import now
from app.modules.whatsapp.models import (
    WhatsAppAccount, WhatsAppBroadcast, WhatsAppContact, WhatsAppConversation, WhatsAppConversationMessage, WhatsAppMessage,
    WhatsAppTemplate,
)

logger = logging.getLogger(__name__)
BATCH, IDLE = 10, 2
MOST_TRIES = 6
FORGOTTEN = timedelta(minutes=10)
KINDS = {"c": WhatsAppConversationMessage, "b": WhatsAppMessage}
Chat, Bulk = WhatsAppConversationMessage, WhatsAppMessage


async def _claim() -> list[tuple[str, int, int]]:
    """Up to BATCH rows as (kind, id, chat or contact). Chats come first; then one running broadcast, picked at random."""
    due = lambda m: (m.try_at.is_(None)) | (m.try_at <= now())  # noqa: E731
    async with async_session() as db:
        rows = [("c", row, row.conversation_id) for row in (await db.execute(
            select(Chat).where(Chat.status == "QUEUED", due(Chat)).order_by(Chat.id).limit(BATCH).with_for_update(skip_locked=True)
        )).scalars()]
        if not rows:
            turn = (await db.execute(select(WhatsAppBroadcast.id).where(
                WhatsAppBroadcast.status == "SENDING",
                select(Bulk.id).where(Bulk.broadcast_id == WhatsAppBroadcast.id, Bulk.status == "PENDING", due(Bulk)).exists(),
            ).order_by(func.random()).limit(1))).scalar_one_or_none()
            if turn is not None:
                rows = [("b", row, row.contact_id) for row in (await db.execute(
                    select(Bulk).where(Bulk.broadcast_id == turn, Bulk.status == "PENDING", due(Bulk))
                    .order_by(Bulk.id).limit(BATCH).with_for_update(skip_locked=True)
                )).scalars()]
        picked = [(kind, row.id, place) for kind, row, place in rows]
        for _, row, _ in rows:
            row.status, row.try_at, row.tries = "SENDING", now(), row.tries + 1
        await db.commit()
        return picked


async def _locked(db, kind: str, row_id: int):
    model = KINDS[kind]
    return (await db.execute(select(model).where(model.id == row_id).with_for_update())).scalar_one_or_none()


async def _drop(db, org_id: int, row, status: str) -> None:
    """The row will not be sent and does not count, neither for the plan nor for the broadcast."""
    row.status = status
    await db.execute(update(WhatsAppBroadcast).where(WhatsAppBroadcast.id == row.broadcast_id).values(
        total_recipients=WhatsAppBroadcast.total_recipients - 1,
    ))
    await give_back_messages(db, org_id, 1)


async def _prepare(kind: str, row_id: int) -> tuple[int, str, str, dict] | None:
    """(organization, address, token, message), or None when this row must not be sent."""
    async with async_session() as db:
        row = await _locked(db, kind, row_id)
        if row is None or row.status != "SENDING":
            return None
        if kind == "c":
            org_id = row.org_id
            chat = await db.get(WhatsAppConversation, row.conversation_id)
            person = await db.get(WhatsAppContact, chat.contact_id)
            content = {"type": "template", "template": row.template} if row.template else {"type": "text", "text": {"body": row.body}}
            if not row.template and not channel.window_open(chat):
                await _fail(db, org_id, kind, row, "window")
                return None
        else:
            broadcast = await db.get(WhatsAppBroadcast, row.broadcast_id)
            org_id = broadcast.org_id
            if broadcast.status != "SENDING":  # paused or stopped a moment ago
                if broadcast.status == "CANCELLED":
                    await _drop(db, org_id, row, "CANCELLED")
                else:
                    row.status, row.tries = "PENDING", row.tries - 1
                await db.commit()
                return None
            person = await db.get(WhatsAppContact, row.contact_id)
            if not person.opt_in or await channel.stopped(db, person):  # said stop while the broadcast was running
                await _drop(db, org_id, row, "SKIPPED")
                await db.commit()
                return None
            template = await db.get(WhatsAppTemplate, broadcast.template_id) if broadcast.template_id else None
            problem = "no_template" if template is None else channel.not_sendable(template)
            if problem:
                await _hold(db, broadcast.id, row, problem)
                return None
            ready, row.body = channel.fill(template, broadcast.values, person.name, broadcast.no_name)
            content = {"type": "template", "template": ready}
        account = await channel.account_of(db, org_id)
        token = channel.token_of(account) if account else None
        if token is None or account.status != "CONNECTED":
            problem = "not_connected" if account is None else "token" if token is None else account.problem or "not_connected"
            if kind == "b":
                await _hold(db, row.broadcast_id, row, problem)
            else:
                await _fail(db, org_id, kind, row, problem)
            return None
        # With a phone number and a WhatsApp id, the number is used. The plus sign matters: without it Meta guesses the country.
        to = {"to": person.phone} if person.phone else {"recipient": person.wa_user_id}
        message = {
            "messaging_product": "whatsapp", "recipient_type": "individual", **to, **content,
            "biz_opaque_callback_data": f"{kind}{row_id}",
        }
        path = f"{account.phone_number_id}/messages"
        await db.commit()
        return org_id, path, token, message


async def _fail(db, org_id: int, kind: str, row, problem: str) -> None:
    if await channel.set_status(db, row, "FAILED", problem) and problem != "no_answer":
        await give_back_messages(db, org_id, 1)
    await db.commit()


async def _hold(db, broadcast_id: int, row, problem: str) -> None:
    """Every other message would fail too, so the whole broadcast waits for a person."""
    row.status, row.tries = "PENDING", 0
    await db.flush()
    await db.execute(update(WhatsAppBroadcast).where(
        WhatsAppBroadcast.id == broadcast_id, WhatsAppBroadcast.status == "SENDING",
    ).values(status="PAUSED", problem=problem))
    await db.commit()


async def _finish(kind: str, row_id: int, org_id: int, wamid: str | None, problem: str | None) -> None:
    async with async_session() as db:
        row = await _locked(db, kind, row_id)
        if row is None:
            return
        if wamid:
            if row.external_message_id is None:
                row.external_message_id = wamid
            row.sent_at = row.sent_at or now()
            if row.status == "SENDING":  # a very fast notice may have said more already
                await channel.set_status(db, row, "SENT")
            await db.commit()
            return
        if row.status != "SENDING":
            return
        if problem == "busy" and row.tries < MOST_TRIES:
            row.status = "QUEUED" if kind == "c" else "PENDING"
            row.try_at = now() + timedelta(seconds=4 ** row.tries)  # 4 s, 16 s, 1 min, 4 min, 17 min
            await db.commit()
            return
        if problem in ("token", "restricted"):
            await db.execute(update(WhatsAppAccount).where(WhatsAppAccount.org_id == org_id).values(status="ERROR", problem=problem))
        if kind == "b" and problem in meta.CAMPAIGN:
            await _hold(db, row.broadcast_id, row, problem)
            return
        if problem == "stopped":
            place = row.contact_id if kind == "b" else (await db.get(WhatsAppConversation, row.conversation_id)).contact_id
            await channel.set_consent(db, await db.get(WhatsAppContact, place), False)
        await _fail(db, org_id, kind, row, problem)


async def _deliver(client: httpx.AsyncClient, kind: str, row_id: int) -> None:
    try:
        order = await _prepare(kind, row_id)
        if order is None:
            return
        org_id, path, token, message = order
        wamid = problem = None
        try:
            answer = await meta.call("POST", path, token, json=message, client=client)
            wamid = str(answer["messages"][0]["id"])[:250]
        except meta.MetaError as exc:
            problem = exc.problem
        except (meta.NoAnswer, KeyError, IndexError, TypeError):
            problem = "no_answer"  # maybe sent, maybe not: never try again by itself
        await _finish(kind, row_id, org_id, wamid, problem)
    except Exception as exc:  # noqa: BLE001 - one message must not stop the others; _tidy marks it later
        logger.error("WhatsApp message %s%s got stuck: %s", kind, row_id, type(exc).__name__)


async def _tidy() -> None:
    """Start broadcasts whose time has come, close finished ones, and give up on rows a crashed process left behind."""
    async with async_session() as db:
        due = (await db.execute(select(WhatsAppBroadcast.id, WhatsAppBroadcast.org_id).where(
            WhatsAppBroadcast.status == "SCHEDULED", WhatsAppBroadcast.scheduled_at <= now(),
        ))).all()
    for broadcast_id, org_id in due:
        async with async_session() as db:
            try:
                broadcast = await channel.locked_broadcast(db, org_id, broadcast_id)
                if broadcast.status == "SCHEDULED":
                    await channel.launch(db, broadcast)
                await db.commit()
            except HTTPException as exc:
                await db.rollback()
                known = exc.detail.get("problem") if isinstance(exc.detail, dict) else None
                problem = "plan" if exc.status_code == 402 else known or "nobody"
                await db.execute(update(WhatsAppBroadcast).where(
                    WhatsAppBroadcast.id == broadcast_id, WhatsAppBroadcast.status == "SCHEDULED",
                ).values(status="FAILED", problem=problem))
                await db.commit()
    async with async_session() as db:
        for kind, model in KINDS.items():
            stuck = (await db.execute(select(model).where(
                model.status == "SENDING", model.try_at < now() - FORGOTTEN,
            ).limit(100).with_for_update(skip_locked=True))).scalars().all()
            for row in stuck:
                await channel.set_status(db, row, "FAILED", "no_answer")
        await db.flush()
        waiting = select(Bulk.id).where(Bulk.broadcast_id == WhatsAppBroadcast.id, Bulk.status.in_(("PENDING", "SENDING")))
        await db.execute(update(WhatsAppBroadcast).where(
            WhatsAppBroadcast.status == "SENDING", ~waiting.exists(),
        ).values(status="SENT"))
        await db.commit()


async def run_once(client: httpx.AsyncClient) -> int:
    """One round. Returns how many messages were handled."""
    await _tidy()
    picked = await _claim()
    lanes: dict[tuple[str, int], list[int]] = {}
    for kind, row_id, place in picked:
        lanes.setdefault((kind, place), []).append(row_id)

    async def lane(kind: str, ids: list[int]) -> None:
        for row_id in ids:  # messages of one chat keep their order
            await _deliver(client, kind, row_id)

    await asyncio.gather(*(lane(kind, ids) for (kind, _), ids in lanes.items()))
    return len(picked)


async def run_forever() -> None:
    async with meta.new_client() as client:
        while True:
            try:
                busy = await run_once(client)
            except Exception as exc:  # noqa: BLE001 - the database may be restarting
                logger.error("The WhatsApp sender failed: %s", type(exc).__name__)
                busy = 0
            if busy < BATCH:
                await asyncio.sleep(IDLE)


if __name__ == "__main__":
    import app.api.v1.api  # noqa: F401 - loads every table

    asyncio.run(run_forever())
