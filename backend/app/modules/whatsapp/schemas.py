import re
from datetime import datetime
from typing import Annotated, Literal, Optional
from pydantic import AwareDatetime, BaseModel, Field, StringConstraints, computed_field, field_validator, model_validator

from app.modules.crm.schemas import ContactPhone, RowId
from app.modules.whatsapp import channel

MetaId = Annotated[str, StringConstraints(strip_whitespace=True, pattern=r"^[0-9]{5,30}$")]
Values = Annotated[list[Annotated[str, StringConstraints(strip_whitespace=True, max_length=500)]], Field(max_length=20)]
NoName = Annotated[str, StringConstraints(strip_whitespace=True, max_length=60)]


# ── The connected number ─────────────────────────────────────────────────────

class AccountIn(BaseModel):
    """Either the code from Meta's own window, or an access token the customer pasted."""
    waba_id: MetaId
    phone_number_id: MetaId
    code: Annotated[str, StringConstraints(strip_whitespace=True, min_length=10, max_length=2000)] | None = None
    token: Annotated[str, StringConstraints(strip_whitespace=True, pattern=r"^[A-Za-z0-9_\-|.]{20,1000}$")] | None = None

    @model_validator(mode="after")
    def one_way(self):
        if (self.code is None) == (self.token is None):
            raise ValueError("Send a code or an access token.")
        return self


class PinIn(BaseModel):
    pin: Annotated[str, StringConstraints(pattern=r"^[0-9]{6}$")]


# ── Contact schemas ──────────────────────────────────────────────────────────

class WhatsAppContactBase(BaseModel):
    phone: Optional[str] = None
    name: Optional[str] = None
    tags: Optional[str] = None
    opt_in: bool = True

class WhatsAppContactCreate(WhatsAppContactBase):
    phone: ContactPhone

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

class WhatsAppTemplateCreate(BaseModel):
    """The status is never taken from the caller: only Meta approves a template."""
    name: Annotated[str, StringConstraints(max_length=200)]
    category: Literal["MARKETING", "UTILITY"] = "MARKETING"
    language: Annotated[str, StringConstraints(pattern=r"^[a-z]{2,3}(_[A-Z]{2,3})?$")] = "en"
    body: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=1024)]
    examples: Values = []

    @field_validator("name")
    @classmethod
    def meta_name(cls, value: str) -> str:
        name = re.sub(r"[\s\-]+", "_", value.strip().lower())
        if not re.fullmatch(r"[a-z0-9_]{1,200}", name):
            raise ValueError("Use only English letters, numbers and _ in the name.")
        return name

class WhatsAppTemplateInDB(BaseModel):
    id: int
    org_id: int
    name: str
    category: str
    language: str
    body: str
    status: str
    reason: Optional[str] = None
    examples: Optional[list[str]] = None
    components: Optional[list[dict]] = Field(None, exclude=True)
    created_at: datetime
    model_config = {"from_attributes": True}

    @computed_field
    @property
    def variables(self) -> list[str]:
        return channel.variables(self.body)

    @computed_field
    @property
    def problem(self) -> str | None:
        """Why it cannot be sent from here, or nothing."""
        return channel.not_sendable(self)


# ── Broadcast schemas ────────────────────────────────────────────────────────

class WhatsAppBroadcastBase(BaseModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=160)]
    template_id: Optional[RowId] = None
    group_id: Optional[RowId] = None

class WhatsAppBroadcastCreate(WhatsAppBroadcastBase):
    pass

class BroadcastSend(BaseModel):
    values: Values = []
    no_name: NoName | None = None
    at: AwareDatetime | None = None  # empty: now

class WhatsAppBroadcastInDB(WhatsAppBroadcastBase):
    id: int
    org_id: int
    status: str
    total_recipients: int
    sent_count: int
    delivered_count: int
    read_count: int
    failed_count: int
    problem: Optional[str] = None
    audience: str = "all"
    values: Optional[list[str]] = None
    no_name: Optional[str] = None
    scheduled_at: Optional[datetime] = None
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


# ── Conversation schemas ─────────────────────────────────────────────────────

ChatStatus = Literal["OPEN", "ASSIGNED", "BOT", "CLOSED", "ARCHIVED"]


class WhatsAppConversationCreate(BaseModel):
    contact_id: RowId


class WhatsAppConversationUpdate(BaseModel):
    status: ChatStatus | None = None
    assigned_to: Optional[RowId] = None
    unread_count: Literal[0] | None = None
    is_pinned: bool | None = None
    is_muted: bool | None = None
    is_archived: bool | None = None


class LastMessage(BaseModel):
    body: Optional[str]
    type: str
    mine: bool


class ConversationOut(BaseModel):
    id: int
    org_id: int
    contact_id: int
    status: str
    assigned_to: Optional[int]
    unread_count: int
    is_pinned: bool
    is_muted: bool
    is_archived: bool
    last_message_at: Optional[datetime]
    created_at: datetime
    name: Optional[str]
    phone: Optional[str]
    opt_in: bool
    open_until: Optional[datetime]
    last: Optional[LastMessage]


class MessageIn(BaseModel):
    """Text, or an approved template with its values. ``key`` is made once per click."""
    key: Annotated[str, StringConstraints(pattern=r"^[A-Za-z0-9-]{8,64}$")]
    body: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=4096)] | None = None
    template_id: RowId | None = None
    values: Values = []
    no_name: NoName | None = None

    @model_validator(mode="after")
    def one_kind(self):
        if (self.body is None) == (self.template_id is None):
            raise ValueError("Send a text or a template.")
        return self


class MessageOut(BaseModel):
    id: str
    sender: Literal["customer", "team", "bot", "broadcast"]
    type: str
    body: Optional[str]
    status: str
    problem: Optional[str]
    at: datetime


class WhatsAppConversationNoteCreate(BaseModel):
    body: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=4000)]


class WhatsAppConversationNoteInDB(BaseModel):
    id: int
    org_id: int
    conversation_id: int
    body: str
    created_by: Optional[int] = None
    created_at: datetime
    model_config = {"from_attributes": True}
