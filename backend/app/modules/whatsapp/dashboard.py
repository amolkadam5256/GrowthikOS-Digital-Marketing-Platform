"""Numbers of the WhatsApp overview: both channels side by side, all from saved rows."""

from __future__ import annotations

from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo

from sqlalchemy import Date, and_, cast, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.email.models import EmailCampaign, EmailContact
from app.modules.identity.models import AuditLog
from app.modules.users.models import User
from app.modules.whatsapp.models import WhatsAppBroadcast, WhatsAppContact, WhatsAppConversation
from app.modules.whatsapp.models import WhatsAppConversationMessage as Message

DAYS = 14
LEFT = ("SENT", "DELIVERED", "READ")  # statuses of a message that went out
ZONE = ZoneInfo("Asia/Kolkata")


async def _totals(db: AsyncSession, model, org_id: int, *columns) -> list[int]:
    row = (await db.execute(
        select(*(func.coalesce(func.sum(column), 0) for column in columns)).where(model.org_id == org_id)
    )).one()
    return [int(value) for value in row]


async def _by_day(db: AsyncSession, since: datetime, moment, amount, *where) -> dict[date, int]:
    day = cast(func.timezone(ZONE.key, moment), Date)
    rows = await db.execute(select(day, amount).where(moment >= since, *where).group_by(day))
    return {when: int(value or 0) for when, value in rows}


async def dashboard(db: AsyncSession, org_id: int, with_activity: bool) -> dict:
    today = datetime.now(ZONE).date()
    first = today - timedelta(days=DAYS - 1)
    month = today.replace(day=1)
    since = datetime.combine(min(first, month), time.min, ZONE)

    out, mine = Message.direction == "OUTBOUND", Message.org_id == org_id
    chat = (await db.execute(select(
        func.count().filter(out, Message.status.in_(LEFT)),
        func.count().filter(out, Message.status.in_(("DELIVERED", "READ"))),
        func.count().filter(out, Message.status == "READ"),
        func.count().filter(Message.direction == "INBOUND"),
        func.count().filter(out, Message.status == "FAILED"),
        func.count().filter(out, Message.status == "QUEUED"),
    ).where(mine))).one()
    bulk = await _totals(
        db, WhatsAppBroadcast, org_id, WhatsAppBroadcast.sent_count, WhatsAppBroadcast.delivered_count,
        WhatsAppBroadcast.read_count, WhatsAppBroadcast.failed_count,
    )
    mail = await _totals(
        db, EmailCampaign, org_id, EmailCampaign.sent_count, EmailCampaign.opened_count,
        EmailCampaign.clicked_count, EmailCampaign.bounced_count, EmailCampaign.unsubscribed_count,
    )
    waiting = (await db.execute(
        select(func.coalesce(func.sum(func.greatest(
            WhatsAppBroadcast.total_recipients - WhatsAppBroadcast.sent_count - WhatsAppBroadcast.failed_count, 0,
        )), 0)).where(WhatsAppBroadcast.org_id == org_id, WhatsAppBroadcast.status == "SENDING")
    )).scalar_one()

    async def rows_of(model, *where) -> int:
        return (await db.execute(select(func.count()).select_from(model).where(model.org_id == org_id, *where))).scalar_one()

    # Per day, in Indian time.
    moment = func.coalesce(Message.sent_at, Message.created_at)
    chats = await _by_day(db, since, moment, func.count(), mine, out, Message.status.in_(LEFT))
    bulks = await _by_day(db, since, WhatsAppBroadcast.sent_at, func.sum(WhatsAppBroadcast.sent_count), WhatsAppBroadcast.org_id == org_id)
    mails = await _by_day(db, since, EmailCampaign.sent_at, func.sum(EmailCampaign.sent_count), EmailCampaign.org_id == org_id)
    replies = await _by_day(db, since, moment, func.count(), mine, Message.direction == "INBOUND")
    failed_chats = await _by_day(db, since, moment, func.count(), mine, out, Message.status == "FAILED")
    failed_bulks = await _by_day(db, since, WhatsAppBroadcast.sent_at, func.sum(WhatsAppBroadcast.failed_count), WhatsAppBroadcast.org_id == org_id)

    whatsapp_days = {day: chats.get(day, 0) + bulks.get(day, 0) for day in {*chats, *bulks}}
    this_month = lambda days: sum(value for day, value in days.items() if day >= month)  # noqa: E731
    days = [first + timedelta(days=i) for i in range(DAYS)]

    statuses = await db.execute(
        select(WhatsAppBroadcast.status, func.count()).where(WhatsAppBroadcast.org_id == org_id)
        .group_by(WhatsAppBroadcast.status).order_by(func.count().desc(), WhatsAppBroadcast.status)
    )
    latest = await db.execute(
        select(WhatsAppBroadcast).where(WhatsAppBroadcast.org_id == org_id).order_by(WhatsAppBroadcast.id.desc()).limit(8)
    )
    activity = None
    if with_activity:
        rows = await db.execute(
            select(AuditLog, User.name).outerjoin(User, User.id == AuditLog.user_id)
            .where(AuditLog.org_id == org_id).order_by(AuditLog.id.desc()).limit(8)
        )
        activity = [
            {"id": log.id, "name": name, "action": log.action, "description": log.description, "created_at": log.created_at}
            for log, name in rows
        ]
    return {
        "contacts": await rows_of(WhatsAppContact) + await rows_of(EmailContact),
        "campaigns": await rows_of(WhatsAppBroadcast) + await rows_of(EmailCampaign),
        "open_chats": await rows_of(
            WhatsAppConversation, and_(WhatsAppConversation.status.in_(("OPEN", "ASSIGNED", "BOT")), WhatsAppConversation.is_archived.is_(False)),
        ),
        "queue": chat[5] + int(waiting),
        "whatsapp": {
            "sent": bulk[0] + chat[0], "delivered": bulk[1] + chat[1], "read": bulk[2] + chat[2],
            "replies": chat[3], "failed": bulk[3] + chat[4],
            "today": whatsapp_days.get(today, 0), "month": this_month(whatsapp_days),
        },
        "email": {
            "sent": mail[0], "opened": mail[1], "clicked": mail[2], "bounced": mail[3], "unsubscribed": mail[4],
            "today": mails.get(today, 0), "month": this_month(mails),
        },
        "days": [
            {
                "day": day, "whatsapp": whatsapp_days.get(day, 0), "email": mails.get(day, 0), "replies": replies.get(day, 0),
                "failed": failed_chats.get(day, 0) + failed_bulks.get(day, 0),
            }
            for day in days
        ],
        "statuses": [{"status": status, "count": number} for status, number in statuses],
        "latest": [{"id": b.id, "name": b.name, "status": b.status, "sent": b.sent_count} for b in latest.scalars()],
        "activity": activity,
    }
