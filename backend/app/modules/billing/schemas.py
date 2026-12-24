"""Phase 5 – Billing Pydantic schemas for request/response validation."""

from datetime import datetime
from typing import Literal, Any, Optional

from pydantic import BaseModel, Field


# ─── Plan Schemas ──────────────────────────────────────────────────────────────

class PlanBase(BaseModel):
    name: str
    slug: str
    description: Optional[str] = None
    price_monthly: float = 0.0
    price_yearly: float = 0.0
    currency: str = "inr"
    billing_cycle: str = "monthly"
    max_users: int = 1
    max_devices_per_user: int = 1
    max_workspaces: int = 2
    max_organizations: int = 1
    storage_limit_gb: float = 5.0
    api_calls_limit: int = 10000
    ai_credits_limit: int = 100
    email_limit: int = 5000
    whatsapp_limit: int = 10000
    automation_limit: int = 100
    crm_contacts_limit: int = 1000
    seo_projects_limit: int = 2
    analytics_limit: int = 5
    custom_branding: bool = False
    white_label: bool = False
    priority_support: bool = False
    feature_flags: Optional[dict[str, Any]] = None
    is_active: bool = True
    is_enterprise: bool = False
    is_trial: bool = False
    trial_days: int = 0
    sort_order: int = 0


class PlanCreate(PlanBase):
    pass


class PlanUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price_monthly: Optional[float] = None
    price_yearly: Optional[float] = None
    max_users: Optional[int] = None
    max_devices_per_user: Optional[int] = None
    max_organizations: Optional[int] = None
    max_workspaces: Optional[int] = None
    storage_limit_gb: Optional[float] = None
    api_calls_limit: Optional[int] = None
    ai_credits_limit: Optional[int] = None
    email_limit: Optional[int] = None
    whatsapp_limit: Optional[int] = None
    custom_branding: Optional[bool] = None
    white_label: Optional[bool] = None
    priority_support: Optional[bool] = None
    feature_flags: Optional[dict[str, Any]] = None
    is_active: Optional[bool] = None


class PlanInDB(PlanBase):
    id: int
    stripe_price_id_monthly: Optional[str] = None
    stripe_price_id_yearly: Optional[str] = None
    razorpay_plan_id: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


# ─── Subscription Schemas ──────────────────────────────────────────────────────

class SubscriptionBase(BaseModel):
    org_id: int
    plan_id: int
    billing_cycle: Literal["monthly", "yearly"] = "monthly"
    auto_renew: bool = True


class SubscriptionCreate(SubscriptionBase):
    coupon_code: Optional[str] = None


class SubscriptionUpdate(BaseModel):
    plan_id: Optional[int] = None
    billing_cycle: Optional[Literal["monthly", "yearly"]] = None
    auto_renew: Optional[bool] = None
    cancel_at_period_end: Optional[bool] = None


class SubscriptionInDB(SubscriptionBase):
    id: int
    status: str
    current_period_start: Optional[datetime] = None
    current_period_end: Optional[datetime] = None
    trial_start: Optional[datetime] = None
    trial_end: Optional[datetime] = None
    canceled_at: Optional[datetime] = None
    paused_at: Optional[datetime] = None
    stripe_subscription_id: Optional[str] = None
    razorpay_subscription_id: Optional[str] = None
    cancel_at_period_end: bool = False
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class SubscriptionWithPlan(SubscriptionInDB):
    plan: Optional[PlanInDB] = None


# ─── Invoice Schemas ───────────────────────────────────────────────────────────

class InvoiceBase(BaseModel):
    org_id: int
    subscription_id: Optional[int] = None
    invoice_number: str
    status: str = "draft"
    subtotal: float = 0.0
    tax_amount: float = 0.0
    discount_amount: float = 0.0
    total_amount: float = 0.0
    amount_paid: float = 0.0
    amount_due: float = 0.0
    currency: str = "inr"


class InvoiceCreate(BaseModel):
    org_id: int
    subscription_id: Optional[int] = None
    plan_id: Optional[int] = None
    coupon_code: Optional[str] = None
    billing_cycle: Optional[Literal["monthly", "yearly"]] = None  # always the one of the subscription


class InvoiceInDB(InvoiceBase):
    id: int
    issue_date: datetime
    due_date: Optional[datetime] = None
    paid_at: Optional[datetime] = None
    billing_name: Optional[str] = None
    billing_email: Optional[str] = None
    billing_address: Optional[str] = None
    tax_id: Optional[str] = None
    tax_breakdown: Optional[list[dict[str, Any]]] = None
    coupon_id: Optional[int] = None
    discount_type: Optional[str] = None
    discount_value: Optional[float] = None
    stripe_invoice_id: Optional[str] = None
    razorpay_invoice_id: Optional[str] = None
    pdf_url: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


# ─── Payment Schemas ───────────────────────────────────────────────────────────

class PaymentBase(BaseModel):
    org_id: int
    invoice_id: Optional[int] = None
    subscription_id: Optional[int] = None
    amount: float
    currency: str = "inr"


class PaymentCreate(PaymentBase):
    payment_method_id: Optional[int] = None
    payment_gateway: Optional[str] = None  # stripe, razorpay
    payment_method_type: Optional[str] = None  # card, upi, netbanking, wallet


class PaymentInDB(PaymentBase):
    id: int
    status: str
    payment_method_type: Optional[str] = None
    payment_gateway: Optional[str] = None
    gateway_payment_id: Optional[str] = None
    gateway_order_id: Optional[str] = None
    card_last4: Optional[str] = None
    card_brand: Optional[str] = None
    failure_reason: Optional[str] = None
    retry_count: int = 0
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class PaymentIntentRequest(BaseModel):
    """Request to create a payment intent via Stripe or Razorpay."""
    invoice_id: int
    payment_gateway: str = "stripe"  # stripe or razorpay
    payment_method_type: str = "card"  # card, upi, netbanking, wallet
    payment_method_id: Optional[int] = None


class PaymentIntentResponse(BaseModel):
    client_secret: Optional[str] = None
    order_id: Optional[str] = None
    gateway: str
    amount: float
    currency: str
    publishable_key: str


# ─── Payment Method Schemas ────────────────────────────────────────────────────

class PaymentMethodBase(BaseModel):
    type: str
    gateway: str


class PaymentMethodCreate(PaymentMethodBase):
    gateway_payment_method_id: Optional[str] = None
    card_brand: Optional[str] = None
    card_last4: Optional[str] = None
    card_exp_month: Optional[int] = None
    card_exp_year: Optional[int] = None
    card_holder_name: Optional[str] = None
    upi_id: Optional[str] = None
    wallet_provider: Optional[str] = None
    is_default: bool = False


class PaymentMethodInDB(PaymentMethodBase):
    id: int
    org_id: int
    gateway_payment_method_id: Optional[str] = None
    card_brand: Optional[str] = None
    card_last4: Optional[str] = None
    card_exp_month: Optional[int] = None
    card_exp_year: Optional[int] = None
    card_holder_name: Optional[str] = None
    upi_id: Optional[str] = None
    wallet_provider: Optional[str] = None
    is_default: bool
    is_expired: bool
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}


# ─── Coupon Schemas ────────────────────────────────────────────────────────────

class CouponBase(BaseModel):
    code: str
    description: Optional[str] = None
    discount_type: str  # percentage, fixed
    discount_value: float
    currency: Optional[str] = None
    applicable_plans: Optional[list[str]] = None
    min_amount: Optional[float] = None
    max_discount: Optional[float] = None
    max_redemptions: Optional[int] = None
    per_user_limit: int = 1
    valid_from: Optional[datetime] = None
    valid_until: Optional[datetime] = None
    is_active: bool = True
    coupon_type: str = "promo"


class CouponCreate(CouponBase):
    pass


class CouponUpdate(BaseModel):
    description: Optional[str] = None
    discount_value: Optional[float] = None
    max_redemptions: Optional[int] = None
    valid_from: Optional[datetime] = None
    valid_until: Optional[datetime] = None
    is_active: Optional[bool] = None


class CouponInDB(CouponBase):
    id: int
    redemption_count: int = 0
    applicable_plans: Optional[list[str]] = None
    metadata_json: Optional[dict[str, Any]] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class CouponValidateRequest(BaseModel):
    code: str
    org_id: int
    plan_id: Optional[int] = None
    amount: Optional[float] = None


class CouponValidateResponse(BaseModel):
    valid: bool
    coupon: Optional[CouponInDB] = None
    discount_amount: float = 0.0
    error: Optional[str] = None


# ─── License Schemas ───────────────────────────────────────────────────────────

class LicenseBase(BaseModel):
    org_id: int
    subscription_id: Optional[int] = None
    license_type: str = "organization"
    scope_id: Optional[int] = None
    scope_type: Optional[str] = None
    max_seats: int = 1


class LicenseCreate(LicenseBase):
    pass


class LicenseInDB(LicenseBase):
    id: int
    license_key: str
    status: str
    activated_at: Optional[datetime] = None
    expires_at: Optional[datetime] = None
    renewed_at: Optional[datetime] = None
    suspended_at: Optional[datetime] = None
    current_seats: int = 0
    metadata_json: Optional[dict[str, Any]] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class LicenseActivateRequest(BaseModel):
    license_key: str


class LicenseActivateResponse(BaseModel):
    license: LicenseInDB
    status: str


# ─── Usage Schemas ─────────────────────────────────────────────────────────────

class UsageLogBase(BaseModel):
    org_id: int
    metric: str
    quantity: int = 0
    unit: str = "count"
    period_type: str = "daily"


class UsageLogCreate(UsageLogBase):
    period_start: datetime
    period_end: datetime


class UsageLogInDB(UsageLogBase):
    id: int
    period_start: datetime
    period_end: datetime
    recorded_at: datetime

    model_config = {"from_attributes": True}


class UsageSummary(BaseModel):
    metric: str
    used: int
    limit: int
    percentage: float
    unit: str = "count"
    remaining: int


class UsageDashboardResponse(BaseModel):
    org_id: int
    period: str
    metrics: list[UsageSummary]
    billing_cycle: str
    plan_name: str


# ─── Tax Schemas ───────────────────────────────────────────────────────────────

class TaxRuleBase(BaseModel):
    name: str
    country: str = "IN"
    state: Optional[str] = None
    tax_type: str = "gst"
    rate: float = 0.0
    is_active: bool = True
    priority: int = 0


class TaxRuleCreate(TaxRuleBase):
    pass


class TaxRuleInDB(TaxRuleBase):
    id: int
    metadata_json: Optional[dict[str, Any]] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


# ─── Transaction Schemas ───────────────────────────────────────────────────────

class TransactionBase(BaseModel):
    org_id: int
    invoice_id: Optional[int] = None
    payment_id: Optional[int] = None
    type: str
    amount: float
    currency: str = "inr"
    status: str = "completed"
    description: Optional[str] = None
    reference: Optional[str] = None


class TransactionInDB(TransactionBase):
    id: int
    metadata_json: Optional[dict[str, Any]] = None
    created_at: datetime

    model_config = {"from_attributes": True}


# ─── Credit Note Schemas ───────────────────────────────────────────────────────

class CreditNoteBase(BaseModel):
    org_id: int
    invoice_id: int
    amount: float
    currency: str = "inr"
    reason: Optional[str] = None


class CreditNoteCreate(CreditNoteBase):
    pass


class CreditNoteInDB(CreditNoteBase):
    id: int
    credit_note_number: str
    status: str
    issued_at: datetime
    applied_at: Optional[datetime] = None
    created_at: datetime

    model_config = {"from_attributes": True}


# ─── Billing Dashboard Schemas ─────────────────────────────────────────────────

class BillingDashboardOverview(BaseModel):
    """Aggregated billing dashboard response."""
    current_plan: Optional[PlanInDB] = None
    subscription: Optional[SubscriptionInDB] = None
    usage: list[UsageSummary] = []
    next_invoice: Optional[InvoiceInDB] = None
    payment_methods: list[PaymentMethodInDB] = []
    recent_invoices: list[InvoiceInDB] = []
    total_spent: float = 0.0
    outstanding_amount: float = 0.0
    trial_available: bool = False


# ─── Webhook Schemas ───────────────────────────────────────────────────────────

class WebhookEvent(BaseModel):
    gateway: str  # stripe, razorpay
    event_type: str
    payload: dict[str, Any]
    signature: Optional[str] = None


# ─── Admin Revenue Report Schemas ──────────────────────────────────────────────

class RevenueMetrics(BaseModel):
    mrr: float = 0.0
    arr: float = 0.0
    total_revenue: float = 0.0
    total_refunds: float = 0.0
    net_revenue: float = 0.0
    customer_count: int = 0
    arpu: float = 0.0  # average revenue per user
    churn_rate: float = 0.0
    renewal_rate: float = 0.0
    payment_success_rate: float = 0.0
    plan_distribution: dict[str, int] = {}
    revenue_by_period: list[dict[str, Any]] = []


class BillingStats(BaseModel):
    total_subscriptions: int = 0
    active_subscriptions: int = 0
    trialing_subscriptions: int = 0
    canceled_subscriptions: int = 0
    total_invoices: int = 0
    paid_invoices: int = 0
    overdue_invoices: int = 0
    total_revenue: float = 0.0
    pending_revenue: float = 0.0
    failed_payments: int = 0
