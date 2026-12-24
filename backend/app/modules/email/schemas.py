from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr


# ── List schemas ─────────────────────────────────────────────────────────────

class EmailListBase(BaseModel):
    name: str
    description: Optional[str] = None

class EmailListCreate(EmailListBase):
    pass

class EmailListInDB(EmailListBase):
    id: int
    org_id: int
    created_at: datetime
    model_config = {"from_attributes": True}


# ── Contact schemas ──────────────────────────────────────────────────────────

class EmailContactBase(BaseModel):
    email: str
    name: Optional[str] = None
    tags: Optional[str] = None
    subscribed: bool = True

class EmailContactCreate(EmailContactBase):
    list_id: Optional[int] = None

class EmailContactUpdate(BaseModel):
    name: Optional[str] = None
    tags: Optional[str] = None
    subscribed: Optional[bool] = None

class EmailContactInDB(EmailContactBase):
    id: int
    org_id: int
    list_id: Optional[int] = None
    created_at: datetime
    model_config = {"from_attributes": True}


# ── Template schemas ─────────────────────────────────────────────────────────

class EmailTemplateBase(BaseModel):
    name: str
    subject: Optional[str] = None
    html_body: Optional[str] = None
    preview_text: Optional[str] = None

class EmailTemplateCreate(EmailTemplateBase):
    pass

class EmailTemplateInDB(EmailTemplateBase):
    id: int
    org_id: int
    created_at: datetime
    model_config = {"from_attributes": True}


# ── Campaign schemas ─────────────────────────────────────────────────────────

class EmailCampaignBase(BaseModel):
    name: str
    subject: str
    list_id: Optional[int] = None
    template_id: Optional[int] = None
    from_name: Optional[str] = None
    from_email: Optional[str] = None
    scheduled_at: Optional[datetime] = None

class EmailCampaignCreate(EmailCampaignBase):
    pass

class EmailCampaignUpdate(BaseModel):
    status: Optional[str] = None
    scheduled_at: Optional[datetime] = None

class EmailCampaignInDB(EmailCampaignBase):
    id: int
    org_id: int
    status: str
    total_recipients: int
    sent_count: int
    delivered_count: int
    opened_count: int
    clicked_count: int
    bounced_count: int
    unsubscribed_count: int
    spam_count: int
    sent_at: Optional[datetime] = None
    created_at: datetime
    model_config = {"from_attributes": True}


# ── Stats schema ─────────────────────────────────────────────────────────────

class EmailStats(BaseModel):
    total_contacts: int
    total_lists: int
    total_campaigns: int
    emails_sent: int
    open_rate: float
    click_rate: float
    bounce_rate: float
    unsubscribe_rate: float
