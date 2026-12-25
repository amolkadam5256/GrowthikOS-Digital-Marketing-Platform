from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, Numeric, String, Text, UniqueConstraint
from sqlalchemy.sql import func

from app.database import Base


def _org():
    return Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)


class ContactGroup(Base):
    """A named set of WhatsApp contacts, used to choose who gets a campaign."""
    __tablename__ = "contact_groups"
    __table_args__ = (UniqueConstraint("org_id", "name", name="uq_contact_groups_org_name"),)

    id = Column(Integer, primary_key=True)
    org_id = _org()
    name = Column(String(80), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)


class ContactGroupMember(Base):
    __tablename__ = "contact_group_members"

    group_id = Column(Integer, ForeignKey("contact_groups.id", ondelete="CASCADE"), primary_key=True)
    contact_id = Column(Integer, ForeignKey("whatsapp_contacts.id", ondelete="CASCADE"), primary_key=True, index=True)


class QuickReply(Base):
    """A saved answer the team inserts by typing /shortcut."""
    __tablename__ = "quick_replies"
    __table_args__ = (UniqueConstraint("org_id", "shortcut", name="uq_quick_replies_org_shortcut"),)

    id = Column(Integer, primary_key=True)
    org_id = _org()
    shortcut = Column(String(40), nullable=False)
    message = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)


class KeywordReply(Base):
    """The answer to send when a customer writes a certain word."""
    __tablename__ = "keyword_replies"
    __table_args__ = (UniqueConstraint("org_id", "keyword", "match", name="uq_keyword_replies_org_keyword"),)

    id = Column(Integer, primary_key=True)
    org_id = _org()
    keyword = Column(String(80), nullable=False)  # lower case
    match = Column(String(10), nullable=False)  # exact, starts, contains
    reply = Column(Text, nullable=False)
    active = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)


class Deal(Base):
    """A possible sale and how far it has come."""
    __tablename__ = "deals"

    id = Column(Integer, primary_key=True)
    org_id = _org()
    contact_id = Column(Integer, ForeignKey("whatsapp_contacts.id", ondelete="SET NULL"), nullable=True, index=True)
    title = Column(String(160), nullable=False)
    stage = Column(String(12), nullable=False, default="new")
    value = Column(Numeric(12, 2), nullable=False, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
