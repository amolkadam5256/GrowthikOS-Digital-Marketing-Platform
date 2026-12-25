"""What happened to each email: kind, outcome and a masked address. Never the text or the link."""

from __future__ import annotations

import logging
from datetime import datetime, timedelta, timezone

from sqlalchemy import Column, DateTime, Integer, String, delete, func
from sqlalchemy.exc import SQLAlchemyError

from app.database import Base, async_session

logger = logging.getLogger(__name__)
KEEP = timedelta(days=90)


class EmailDelivery(Base):
    __tablename__ = "email_deliveries"

    id = Column(Integer, primary_key=True)
    kind = Column(String(40), nullable=False)
    recipient = Column(String(255), nullable=False)
    status = Column(String(10), nullable=False)  # sent, failed
    reason = Column(String(100), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False, index=True)


def masked(address: str) -> str:
    """ana@example.com -> a***@example.com"""
    name, _, domain = address.rpartition("@")
    return f"{name[:1]}***@{domain}"[:255]


async def record(kind: str, to: str, reason: str | None) -> None:
    """In a session of its own, because the request is already answered. A lost note must not lose the email."""
    recipient = ", ".join(masked(one.strip()) for one in to.split(","))[:255]
    try:
        async with async_session() as db:
            db.add(EmailDelivery(kind=kind, recipient=recipient, status="failed" if reason else "sent", reason=reason))
            await db.execute(delete(EmailDelivery).where(EmailDelivery.created_at < datetime.now(timezone.utc) - KEEP))
            await db.commit()
    except (OSError, SQLAlchemyError) as exc:
        logger.error("Could not note the %s email: %s", kind, type(exc).__name__)
