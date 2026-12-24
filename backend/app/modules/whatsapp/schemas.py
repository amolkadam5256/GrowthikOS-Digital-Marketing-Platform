from datetime import datetime
from typing import Optional
from pydantic import BaseModel


# ── Contact schemas ──────────────────────────────────────────────────────────

class WhatsAppContactBase(BaseModel):
    phone: str
    name: Optional[str] = None
    tags: Optional[str] = None
    opt_in: bool = True

class WhatsAppContactCreate(WhatsAppContactBase):
    pass

class WhatsAppContactUpdate(BaseModel):
    name: Optional[str] = None
    tags: Optional[str] = None
    opt_in: Optional[bool] = None

class WhatsAppContactInDB(WhatsAppContactBase):
    id: int
    org_id: int
    created_at: datetime
    model_config = {"from_attributes": True}


# ── Template schemas ─────────────────────────────────────────────────────────

class WhatsAppTemplateBase(BaseModel):
    name: str
    category: str = "MARKETING"
    language: str = "en"
    body: str
    status: str = "PENDING"

class WhatsAppTemplateCreate(WhatsAppTemplateBase):
    pass

class WhatsAppTemplateInDB(WhatsAppTemplateBase):
    id: int
    org_id: int
    created_at: datetime
    model_config = {"from_attributes": True}


# ── Broadcast schemas ────────────────────────────────────────────────────────

class WhatsAppBroadcastBase(BaseModel):
    name: str
    template_id: Optional[int] = None
    scheduled_at: Optional[datetime] = None

class WhatsAppBroadcastCreate(WhatsAppBroadcastBase):
    pass

class WhatsAppBroadcastUpdate(BaseModel):
    status: Optional[str] = None
    scheduled_at: Optional[datetime] = None

class WhatsAppBroadcastInDB(WhatsAppBroadcastBase):
    id: int
    org_id: int
    status: str
    total_recipients: int
    sent_count: int
    delivered_count: int
    read_count: int
    failed_count: int
    sent_at: Optional[datetime] = None
    created_at: datetime
    model_config = {"from_attributes": True}


# ── Stats schema ─────────────────────────────────────────────────────────────

class WhatsAppStats(BaseModel):
    total_contacts: int
    total_broadcasts: int
    messages_sent: int
    delivered_rate: float
    read_rate: float
    failed_count: int


# â”€â”€ Conversation schemas â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

class WhatsAppConversationBase(BaseModel):
    contact_id: int
    status: str = "OPEN"
    assigned_to: Optional[int] = None
    unread_count: int = 0
    is_pinned: bool = False
    is_muted: bool = False
    is_archived: bool = False


class WhatsAppConversationCreate(WhatsAppConversationBase):
    pass


class WhatsAppConversationUpdate(BaseModel):
    status: Optional[str] = None
    assigned_to: Optional[int] = None
    unread_count: Optional[int] = None
    is_pinned: Optional[bool] = None
    is_muted: Optional[bool] = None
    is_archived: Optional[bool] = None


class WhatsAppConversationInDB(WhatsAppConversationBase):
    id: int
    org_id: int
    last_message_at: Optional[datetime] = None
    created_at: datetime
    model_config = {"from_attributes": True}


class WhatsAppConversationMessageBase(BaseModel):
    conversation_id: int
    direction: str = "INBOUND"
    sender_type: str = "CUSTOMER"
    body: Optional[str] = None
    message_type: str = "TEXT"
    status: str = "SENT"
    external_message_id: Optional[str] = None
    created_by: Optional[int] = None
    sent_at: Optional[datetime] = None


class WhatsAppConversationMessageCreate(WhatsAppConversationMessageBase):
    pass


class WhatsAppConversationMessageInDB(WhatsAppConversationMessageBase):
    id: int
    org_id: int
    created_at: datetime
    model_config = {"from_attributes": True}


class WhatsAppConversationNoteBase(BaseModel):
    conversation_id: int
    body: str
    created_by: Optional[int] = None


class WhatsAppConversationNoteCreate(WhatsAppConversationNoteBase):
    pass


class WhatsAppConversationNoteInDB(WhatsAppConversationNoteBase):
    id: int
    org_id: int
    created_at: datetime
    model_config = {"from_attributes": True}
