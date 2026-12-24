from sqlalchemy import Boolean, Column, Integer, String, ForeignKey, DateTime, Text
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base


class WhatsAppContact(Base):
    """A contact (phone number) in the WhatsApp module for an organization."""
    __tablename__ = "whatsapp_contacts"

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    phone = Column(String, nullable=False)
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
    status = Column(String, nullable=False, default="PENDING")  # PENDING, APPROVED, REJECTED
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
    status = Column(String, nullable=False, default="DRAFT")  # DRAFT, SCHEDULED, SENDING, SENT, FAILED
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

    id = Column(Integer, primary_key=True, index=True)
    broadcast_id = Column(Integer, ForeignKey("whatsapp_broadcasts.id", ondelete="CASCADE"), nullable=True, index=True)
    contact_id = Column(Integer, ForeignKey("whatsapp_contacts.id", ondelete="CASCADE"), nullable=False, index=True)
    direction = Column(String, nullable=False, default="outbound")  # outbound, inbound
    body = Column(Text, nullable=True)
    status = Column(String, nullable=False, default="PENDING")  # PENDING, SENT, DELIVERED, READ, FAILED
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

    id = Column(Integer, primary_key=True, index=True)
    conversation_id = Column(Integer, ForeignKey("whatsapp_conversations.id", ondelete="CASCADE"), nullable=False, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    direction = Column(String, nullable=False, default="INBOUND")  # INBOUND, OUTBOUND
    sender_type = Column(String, nullable=False, default="CUSTOMER")  # CUSTOMER, AGENT, BOT, SYSTEM
    body = Column(Text, nullable=True)
    message_type = Column(String, nullable=False, default="TEXT")  # TEXT, IMAGE, VIDEO, AUDIO, DOCUMENT, LOCATION
    status = Column(String, nullable=False, default="SENT")  # QUEUED, SENT, DELIVERED, READ, FAILED
    external_message_id = Column(String, nullable=True, index=True)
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
