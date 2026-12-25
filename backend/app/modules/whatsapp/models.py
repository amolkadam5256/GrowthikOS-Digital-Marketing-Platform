from sqlalchemy import JSON, Boolean, Column, Integer, String, ForeignKey, DateTime, Index, Text, UniqueConstraint
from sqlalchemy.sql import func, text
from sqlalchemy.orm import relationship
from app.database import Base


class WhatsAppAccount(Base):
    """The WhatsApp Business number an organization connected. One number per organization."""
    __tablename__ = "whatsapp_accounts"

    id = Column(Integer, primary_key=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, unique=True)
    waba_id = Column(String(32), nullable=False, index=True)  # Meta calls it the Messaging account id
    phone_number_id = Column(String(32), nullable=False, unique=True)
    phone = Column(String(40), nullable=False)
    name = Column(String(200), nullable=True)
    token = Column(Text, nullable=False)  # encrypted, never leaves the server
    status = Column(String(20), nullable=False)  # CONNECTED, PIN_NEEDED, ERROR
    problem = Column(String(40), nullable=True)  # a word from app/integrations/meta.py
    quality = Column(String(20), nullable=True)
    templates_synced_at = Column(DateTime(timezone=True), nullable=True)
    connected_by = Column(Integer, ForeignKey("user.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)


class WhatsAppOptOut(Base):
    """People who asked to stop. Kept when the contact is deleted, so adding them again does not undo it."""
    __tablename__ = "whatsapp_opt_outs"

    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), primary_key=True)
    address = Column(String(140), primary_key=True)  # phone number or WhatsApp user id
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)


class WhatsAppContact(Base):
    """A contact (phone number) in the WhatsApp module for an organization."""
    __tablename__ = "whatsapp_contacts"
    __table_args__ = (UniqueConstraint("org_id", "wa_user_id", name="uq_whatsapp_contacts_org_user"),)

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    phone = Column(String, nullable=True)  # empty when WhatsApp hides it behind a username
    wa_user_id = Column(String(140), nullable=True)  # Meta's id of this person for this business
    name = Column(String, nullable=True)
    tags = Column(String, nullable=True)          # comma-separated tags
    opt_in = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    organization = relationship("Organization")
    messages = relationship("WhatsAppMessage", back_populates="contact", cascade="all, delete-orphan")


class WhatsAppTemplate(Base):
    """A WhatsApp message template (pre-approved by Meta)."""
    __tablename__ = "whatsapp_templates"

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String, nullable=False)
    category = Column(String, nullable=False, default="MARKETING")  # MARKETING, UTILITY, AUTHENTICATION
    language = Column(String, nullable=False, default="en")
    body = Column(Text, nullable=False)
    status = Column(String, nullable=False, default="DRAFT")
    # DRAFT (only here), PENDING, APPROVED, REJECTED, PAUSED, DISABLED, ARCHIVED, DELETED
    meta_id = Column(String(32), nullable=True, index=True)
    reason = Column(Text, nullable=True)  # why Meta refused it
    parameter_format = Column(String(20), nullable=False, default="POSITIONAL", server_default="POSITIONAL")
    examples = Column(JSON, nullable=True)  # one example for each variable, for the check by Meta
    components = Column(JSON, nullable=True)  # as Meta returned them
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    organization = relationship("Organization")
    broadcasts = relationship("WhatsAppBroadcast", back_populates="template")


class WhatsAppBroadcast(Base):
    """A scheduled or sent broadcast campaign."""
    __tablename__ = "whatsapp_broadcasts"

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    template_id = Column(Integer, ForeignKey("whatsapp_templates.id", ondelete="SET NULL"), nullable=True)
    name = Column(String, nullable=False)
    status = Column(String, nullable=False, default="DRAFT")  # DRAFT, SCHEDULED, SENDING, PAUSED, SENT, CANCELLED, FAILED
    group_id = Column(Integer, ForeignKey("contact_groups.id", ondelete="SET NULL"), nullable=True)
    audience = Column(String(10), nullable=False, default="all", server_default="all")  # all, group
    values = Column(JSON, nullable=True)  # text for each variable; {name} becomes the name of the person
    no_name = Column(String(60), nullable=True)  # used when a person has no name
    problem = Column(String(40), nullable=True)
    checked = Column(Boolean, nullable=False, default=False, server_default="false")  # paused once for failures, then resumed
    scheduled_at = Column(DateTime(timezone=True), nullable=True)
    sent_at = Column(DateTime(timezone=True), nullable=True)
    total_recipients = Column(Integer, nullable=False, default=0)
    sent_count = Column(Integer, nullable=False, default=0)
    delivered_count = Column(Integer, nullable=False, default=0)
    read_count = Column(Integer, nullable=False, default=0)
    failed_count = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    organization = relationship("Organization")
    template = relationship("WhatsAppTemplate", back_populates="broadcasts")
    messages = relationship("WhatsAppMessage", back_populates="broadcast", cascade="all, delete-orphan")


class WhatsAppMessage(Base):
    """An individual WhatsApp message sent as part of a broadcast or conversation."""
    __tablename__ = "whatsapp_messages"
    __table_args__ = (
        UniqueConstraint("broadcast_id", "contact_id", name="uq_whatsapp_messages_once"),
        Index("ix_whatsapp_messages_waiting", "status", "id", postgresql_where=text("status IN ('PENDING', 'SENDING')")),
    )

    id = Column(Integer, primary_key=True, index=True)
    broadcast_id = Column(Integer, ForeignKey("whatsapp_broadcasts.id", ondelete="CASCADE"), nullable=True, index=True)
    contact_id = Column(Integer, ForeignKey("whatsapp_contacts.id", ondelete="CASCADE"), nullable=False, index=True)
    direction = Column(String, nullable=False, default="outbound")  # outbound, inbound
    body = Column(Text, nullable=True)
    status = Column(String, nullable=False, default="PENDING")  # PENDING, SENDING, SENT, DELIVERED, READ, FAILED, CANCELLED, SKIPPED
    external_message_id = Column(String, nullable=True, unique=True)
    problem = Column(String(40), nullable=True)
    tries = Column(Integer, nullable=False, default=0, server_default="0")
    try_at = Column(DateTime(timezone=True), nullable=True)  # not before; while SENDING: when it was picked up
    sent_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    broadcast = relationship("WhatsAppBroadcast", back_populates="messages")
    contact = relationship("WhatsAppContact", back_populates="messages")


class WhatsAppConversation(Base):
    """A customer conversation thread for enterprise inbox workflows."""

    __tablename__ = "whatsapp_conversations"

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    contact_id = Column(Integer, ForeignKey("whatsapp_contacts.id", ondelete="CASCADE"), nullable=False, index=True)
    status = Column(String, nullable=False, default="OPEN")  # OPEN, ASSIGNED, BOT, CLOSED, ARCHIVED
    assigned_to = Column(Integer, ForeignKey("user.id", ondelete="SET NULL"), nullable=True)
    last_message_at = Column(DateTime(timezone=True), nullable=True)
    last_inbound_at = Column(DateTime(timezone=True), nullable=True)  # free text is allowed for 24 hours after this
    unread_count = Column(Integer, nullable=False, default=0)
    is_pinned = Column(Boolean, nullable=False, default=False)
    is_muted = Column(Boolean, nullable=False, default=False)
    is_archived = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    organization = relationship("Organization")
    contact = relationship("WhatsAppContact")
    assignee = relationship("User", foreign_keys=[assigned_to])
    messages = relationship("WhatsAppConversationMessage", back_populates="conversation", cascade="all, delete-orphan")
    notes = relationship("WhatsAppConversationNote", back_populates="conversation", cascade="all, delete-orphan")


class WhatsAppConversationMessage(Base):
    """A message in a WhatsApp conversation thread."""

    __tablename__ = "whatsapp_conversation_messages"
    __table_args__ = (
        UniqueConstraint("org_id", "once_key", name="uq_whatsapp_conversation_messages_once"),
        Index("ix_whatsapp_conversation_messages_waiting", "status", "id", postgresql_where=text("status IN ('QUEUED', 'SENDING')")),
    )

    id = Column(Integer, primary_key=True, index=True)
    conversation_id = Column(Integer, ForeignKey("whatsapp_conversations.id", ondelete="CASCADE"), nullable=False, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    direction = Column(String, nullable=False, default="INBOUND")  # INBOUND, OUTBOUND
    sender_type = Column(String, nullable=False, default="CUSTOMER")  # CUSTOMER, AGENT, BOT, SYSTEM
    body = Column(Text, nullable=True)
    message_type = Column(String, nullable=False, default="TEXT")  # TEXT, IMAGE, VIDEO, AUDIO, DOCUMENT, LOCATION
    status = Column(String, nullable=False, default="SENT")  # QUEUED, SENDING, SENT, DELIVERED, READ, FAILED
    external_message_id = Column(String, nullable=True, unique=True)
    template = Column(JSON, nullable=True)  # what to send when it is a template
    once_key = Column(String(64), nullable=True)  # the same click never sends twice
    problem = Column(String(40), nullable=True)
    tries = Column(Integer, nullable=False, default=0, server_default="0")
    try_at = Column(DateTime(timezone=True), nullable=True)
    created_by = Column(Integer, ForeignKey("user.id", ondelete="SET NULL"), nullable=True)
    sent_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    conversation = relationship("WhatsAppConversation", back_populates="messages")
    author = relationship("User", foreign_keys=[created_by])


class WhatsAppConversationNote(Base):
    """Internal note attached to a conversation thread."""

    __tablename__ = "whatsapp_conversation_notes"

    id = Column(Integer, primary_key=True, index=True)
    conversation_id = Column(Integer, ForeignKey("whatsapp_conversations.id", ondelete="CASCADE"), nullable=False, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    body = Column(Text, nullable=False)
    created_by = Column(Integer, ForeignKey("user.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    conversation = relationship("WhatsAppConversation", back_populates="notes")
    author = relationship("User", foreign_keys=[created_by])


class WhatsAppLabel(Base):
    """A reusable label applied to contacts and conversations."""

    __tablename__ = "whatsapp_labels"

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String, nullable=False)
    color = Column(String, nullable=False, default="#d90b1c")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
