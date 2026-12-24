"""Phase 5 – Billing, Subscription, Licensing & Monetization ORM models.

Tables:
  - BillingPlan         : subscription plan definitions
  - Subscription        : org ↔ plan lifecycle
  - Invoice             : generated invoices
  - Payment             : payment records
  - PaymentMethod       : saved cards / UPI / wallets
  - Coupon              : discount codes
  - CouponRedemption    : who used which coupon
  - License             : org / workspace / module licenses
  - UsageLog            : per-org usage metering
  - TaxRule             : regional tax configuration
  - Transaction         : ledger entries (refunds, credits, adjustments)
  - CreditNote          : credit notes issued against invoices
"""

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


# ─── Billing Plan ──────────────────────────────────────────────────────────────

class BillingPlan(Base):
    """Subscription plan definition with limits and feature flags."""

    __tablename__ = "billing_plans"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, unique=True, index=True)
    slug = Column(String(100), nullable=False, unique=True, index=True)
    description = Column(Text, nullable=True)

    # Pricing
    price_monthly = Column(Float, nullable=False, default=0.0)
    price_yearly = Column(Float, nullable=False, default=0.0)
    currency = Column(String(10), nullable=False, default="inr")
    billing_cycle = Column(String(20), nullable=False, default="monthly")  # monthly, yearly, lifetime

    # Limits
    max_users = Column(Integer, default=1)
    max_devices_per_user = Column(Integer, nullable=False, default=1, server_default="1")
    max_workspaces = Column(Integer, default=2)
    max_organizations = Column(Integer, default=1)
    storage_limit_gb = Column(Float, default=5.0)
    api_calls_limit = Column(Integer, default=10000)
    ai_credits_limit = Column(Integer, default=100)
    email_limit = Column(Integer, default=5000)
    whatsapp_limit = Column(Integer, default=10000)
    automation_limit = Column(Integer, default=100)
    crm_contacts_limit = Column(Integer, default=1000)
    seo_projects_limit = Column(Integer, default=2)
    analytics_limit = Column(Integer, default=5)

    # Feature flags
    custom_branding = Column(Boolean, default=False)
    white_label = Column(Boolean, default=False)
    priority_support = Column(Boolean, default=False)
    feature_flags = Column(JSON, nullable=True)  # {"module_x": true, ...}

    # Metadata
    is_active = Column(Boolean, default=True)
    is_enterprise = Column(Boolean, default=False)
    is_trial = Column(Boolean, default=False)
    trial_days = Column(Integer, default=0)
    sort_order = Column(Integer, default=0)
    stripe_price_id_monthly = Column(String(255), nullable=True)
    stripe_price_id_yearly = Column(String(255), nullable=True)
    razorpay_plan_id = Column(String(255), nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    subscriptions = relationship("Subscription", back_populates="plan", cascade="all, delete-orphan")


# ─── Subscription ──────────────────────────────────────────────────────────────

class Subscription(Base):
    """Tracks an organization's subscription lifecycle."""

    __tablename__ = "subscriptions"

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    plan_id = Column(Integer, ForeignKey("billing_plans.id", ondelete="RESTRICT"), nullable=False)

    status = Column(String(30), nullable=False, default="active")
    # active, trialing, past_due, paused, canceled, expired, grace_period

    billing_cycle = Column(String(20), nullable=False, default="monthly")
    current_period_start = Column(DateTime(timezone=True), nullable=True)
    current_period_end = Column(DateTime(timezone=True), nullable=True)
    trial_start = Column(DateTime(timezone=True), nullable=True)
    trial_end = Column(DateTime(timezone=True), nullable=True)
    # End of the time that was really paid for. Only a confirmed payment moves it.
    paid_until = Column(DateTime(timezone=True), nullable=True)
    created_by = Column(Integer, ForeignKey("user.id", ondelete="SET NULL"), nullable=True)
    canceled_at = Column(DateTime(timezone=True), nullable=True)
    paused_at = Column(DateTime(timezone=True), nullable=True)
    resumed_at = Column(DateTime(timezone=True), nullable=True)

    # Payment gateway references
    stripe_subscription_id = Column(String(255), nullable=True)
    razorpay_subscription_id = Column(String(255), nullable=True)

    # Auto-renew
    auto_renew = Column(Boolean, default=True)
    cancel_at_period_end = Column(Boolean, default=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    plan = relationship("BillingPlan", back_populates="subscriptions")
    invoices = relationship("Invoice", back_populates="subscription", cascade="all, delete-orphan")
    payments = relationship("Payment", back_populates="subscription", cascade="all, delete-orphan")
    licenses = relationship("License", back_populates="subscription", cascade="all, delete-orphan")


# ─── Invoice ───────────────────────────────────────────────────────────────────

class Invoice(Base):
    """Generated invoice for a subscription period."""

    __tablename__ = "invoices"

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    subscription_id = Column(Integer, ForeignKey("subscriptions.id", ondelete="SET NULL"), nullable=True)

    invoice_number = Column(String(50), nullable=False, unique=True, index=True)
    status = Column(String(30), nullable=False, default="draft")
    # draft, open, paid, void, overdue, refunded, partially_refunded

    # Amounts (in smallest currency unit converted to float, e.g. rupees)
    subtotal = Column(Float, nullable=False, default=0.0)
    tax_amount = Column(Float, nullable=False, default=0.0)
    discount_amount = Column(Float, nullable=False, default=0.0)
    total_amount = Column(Float, nullable=False, default=0.0)
    amount_paid = Column(Float, nullable=False, default=0.0)
    amount_due = Column(Float, nullable=False, default=0.0)
    currency = Column(String(10), nullable=False, default="inr")

    # Dates
    issue_date = Column(DateTime(timezone=True), server_default=func.now())
    due_date = Column(DateTime(timezone=True), nullable=True)
    paid_at = Column(DateTime(timezone=True), nullable=True)

    # Billing address snapshot
    billing_name = Column(String(255), nullable=True)
    billing_email = Column(String(255), nullable=True)
    billing_address = Column(Text, nullable=True)
    tax_id = Column(String(100), nullable=True)

    # Tax breakdown
    tax_breakdown = Column(JSON, nullable=True)  # [{"label": "GST 18%", "amount": 899.82}]

    # Coupon
    coupon_id = Column(Integer, ForeignKey("coupons.id", ondelete="SET NULL"), nullable=True)
    discount_type = Column(String(20), nullable=True)  # percentage, fixed
    discount_value = Column(Float, nullable=True)

    # Gateway references
    stripe_invoice_id = Column(String(255), nullable=True)
    razorpay_invoice_id = Column(String(255), nullable=True)

    # PDF
    pdf_url = Column(String(500), nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    subscription = relationship("Subscription", back_populates="invoices")
    payments = relationship("Payment", back_populates="invoice", cascade="all, delete-orphan")
    credit_notes = relationship("CreditNote", back_populates="invoice", cascade="all, delete-orphan")


# ─── Payment ───────────────────────────────────────────────────────────────────

class Payment(Base):
    """Records individual payment attempts against invoices."""

    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    invoice_id = Column(Integer, ForeignKey("invoices.id", ondelete="SET NULL"), nullable=True)
    subscription_id = Column(Integer, ForeignKey("subscriptions.id", ondelete="SET NULL"), nullable=True)

    amount = Column(Float, nullable=False, default=0.0)
    currency = Column(String(10), nullable=False, default="inr")
    status = Column(String(30), nullable=False, default="pending")
    # pending, processing, succeeded, failed, refunded, partially_refunded

    payment_method_type = Column(String(30), nullable=True)  # card, upi, netbanking, wallet
    payment_gateway = Column(String(30), nullable=True)  # stripe, razorpay

    gateway_payment_id = Column(String(255), nullable=True)
    gateway_order_id = Column(String(255), nullable=True)

    # Card details (masked)
    card_last4 = Column(String(4), nullable=True)
    card_brand = Column(String(20), nullable=True)

    failure_reason = Column(Text, nullable=True)
    failure_code = Column(String(100), nullable=True)
    retry_count = Column(Integer, default=0)

    metadata_json = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    invoice = relationship("Invoice", back_populates="payments")
    subscription = relationship("Subscription", back_populates="payments")


# ─── Payment Method ────────────────────────────────────────────────────────────

class PaymentMethod(Base):
    """Saved payment methods for an organization."""

    __tablename__ = "payment_methods"

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)

    type = Column(String(30), nullable=False)  # card, upi, netbanking, wallet
    gateway = Column(String(30), nullable=False)  # stripe, razorpay
    gateway_payment_method_id = Column(String(255), nullable=True)

    # Card info
    card_brand = Column(String(20), nullable=True)
    card_last4 = Column(String(4), nullable=True)
    card_exp_month = Column(Integer, nullable=True)
    card_exp_year = Column(Integer, nullable=True)
    card_holder_name = Column(String(255), nullable=True)

    # UPI / wallet
    upi_id = Column(String(255), nullable=True)
    wallet_provider = Column(String(50), nullable=True)

    is_default = Column(Boolean, default=False)
    is_expired = Column(Boolean, default=False)
    status = Column(String(20), default="active")  # active, expired, revoked

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


# ─── Coupon ────────────────────────────────────────────────────────────────────

class Coupon(Base):
    """Discount coupon / promo code definitions."""

    __tablename__ = "coupons"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(50), nullable=False, unique=True, index=True)
    description = Column(Text, nullable=True)

    discount_type = Column(String(20), nullable=False)  # percentage, fixed
    discount_value = Column(Float, nullable=False, default=0.0)
    currency = Column(String(10), nullable=True)  # for fixed discounts

    # Applicability
    applicable_plans = Column(JSON, nullable=True)  # [plan_slug, ...] or null = all
    min_amount = Column(Float, nullable=True)
    max_discount = Column(Float, nullable=True)

    # Usage limits
    max_redemptions = Column(Integer, nullable=True)
    redemption_count = Column(Integer, default=0)
    per_user_limit = Column(Integer, default=1)

    # Validity
    valid_from = Column(DateTime(timezone=True), nullable=True)
    valid_until = Column(DateTime(timezone=True), nullable=True)
    is_active = Column(Boolean, default=True)

    # Type
    coupon_type = Column(String(30), default="promo")
    # promo, referral, seasonal, partner, credit

    metadata_json = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    redemptions = relationship("CouponRedemption", back_populates="coupon", cascade="all, delete-orphan")


# ─── Coupon Redemption ─────────────────────────────────────────────────────────

class CouponRedemption(Base):
    """Tracks which org/user redeemed which coupon."""

    __tablename__ = "coupon_redemptions"

    id = Column(Integer, primary_key=True, index=True)
    coupon_id = Column(Integer, ForeignKey("coupons.id", ondelete="CASCADE"), nullable=False)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="SET NULL"), nullable=True)
    invoice_id = Column(Integer, ForeignKey("invoices.id", ondelete="SET NULL"), nullable=True)
    discount_applied = Column(Float, nullable=False, default=0.0)
    redeemed_at = Column(DateTime(timezone=True), server_default=func.now())

    coupon = relationship("Coupon", back_populates="redemptions")

    __table_args__ = (
        UniqueConstraint("coupon_id", "org_id", name="uq_coupon_org"),
    )


# ─── License ───────────────────────────────────────────────────────────────────

class License(Base):
    """License keys for organizations, workspaces, modules, or seats."""

    __tablename__ = "licenses"

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    subscription_id = Column(Integer, ForeignKey("subscriptions.id", ondelete="SET NULL"), nullable=True)

    license_key = Column(String(255), nullable=False, unique=True, index=True)
    license_type = Column(String(30), nullable=False, default="organization")
    # organization, workspace, seat, module, trial, enterprise

    scope_id = Column(Integer, nullable=True)  # workspace_id or module_id depending on type
    scope_type = Column(String(30), nullable=True)  # workspace, module, seat

    status = Column(String(30), nullable=False, default="active")
    # active, expired, suspended, revoked

    activated_at = Column(DateTime(timezone=True), nullable=True)
    expires_at = Column(DateTime(timezone=True), nullable=True)
    renewed_at = Column(DateTime(timezone=True), nullable=True)
    suspended_at = Column(DateTime(timezone=True), nullable=True)

    max_seats = Column(Integer, default=1)
    current_seats = Column(Integer, default=0)

    metadata_json = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    subscription = relationship("Subscription", back_populates="licenses")


# ─── Usage Log ─────────────────────────────────────────────────────────────────

class UsageLog(Base):
    """Per-organization usage metering across all platform dimensions."""

    __tablename__ = "usage_logs"

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)

    metric = Column(String(50), nullable=False, index=True)
    # api_calls, ai_tokens, email_sends, whatsapp_messages, storage_bytes,
    # bandwidth_bytes, contacts, campaigns, projects, reports, users, automation_runs

    quantity = Column(Integer, nullable=False, default=0)
    unit = Column(String(20), nullable=False, default="count")  # count, bytes, tokens

    period_start = Column(DateTime(timezone=True), nullable=False)
    period_end = Column(DateTime(timezone=True), nullable=False)
    period_type = Column(String(10), nullable=False, default="daily")  # daily, weekly, monthly, yearly

    recorded_at = Column(DateTime(timezone=True), server_default=func.now())

    __table_args__ = (
        UniqueConstraint("org_id", "metric", "period_start", "period_type", name="uq_usage_period"),
    )


# ─── Tax Rule ──────────────────────────────────────────────────────────────────

class TaxRule(Base):
    """Regional tax configuration (GST, VAT, Sales Tax)."""

    __tablename__ = "tax_rules"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    country = Column(String(100), nullable=False, default="IN")
    state = Column(String(100), nullable=True)
    tax_type = Column(String(30), nullable=False, default="gst")  # gst, vat, sales_tax
    rate = Column(Float, nullable=False, default=0.0)
    is_active = Column(Boolean, default=True)
    priority = Column(Integer, default=0)  # higher = applied first
    metadata_json = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


# ─── Transaction (Ledger) ─────────────────────────────────────────────────────

class Transaction(Base):
    """Financial ledger entries for refunds, credits, adjustments."""

    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    invoice_id = Column(Integer, ForeignKey("invoices.id", ondelete="SET NULL"), nullable=True)
    payment_id = Column(Integer, ForeignKey("payments.id", ondelete="SET NULL"), nullable=True)

    type = Column(String(30), nullable=False)  # payment, refund, credit, adjustment, chargeback
    amount = Column(Float, nullable=False, default=0.0)
    currency = Column(String(10), nullable=False, default="inr")
    status = Column(String(30), nullable=False, default="completed")  # pending, completed, failed, reversed
    description = Column(Text, nullable=True)
    reference = Column(String(255), nullable=True)  # external reference

    metadata_json = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


# ─── Credit Note ───────────────────────────────────────────────────────────────

class CreditNote(Base):
    """Credit notes issued against invoices."""

    __tablename__ = "credit_notes"

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    invoice_id = Column(Integer, ForeignKey("invoices.id", ondelete="CASCADE"), nullable=False)

    credit_note_number = Column(String(50), nullable=False, unique=True, index=True)
    amount = Column(Float, nullable=False, default=0.0)
    currency = Column(String(10), nullable=False, default="inr")
    reason = Column(Text, nullable=True)
    status = Column(String(20), nullable=False, default="issued")  # issued, applied, void

    issued_at = Column(DateTime(timezone=True), server_default=func.now())
    applied_at = Column(DateTime(timezone=True), nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    invoice = relationship("Invoice", back_populates="credit_notes")
