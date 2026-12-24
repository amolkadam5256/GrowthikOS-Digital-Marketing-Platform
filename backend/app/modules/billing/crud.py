"""Phase 5 – Billing CRUD operations."""

import uuid
from datetime import datetime, timedelta, timezone
from typing import Optional

from sqlalchemy import Integer, cast, delete, func, or_, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.billing.models import (
    BillingPlan,
    Coupon,
    CouponRedemption,
    CreditNote,
    Invoice,
    License,
    Payment,
    PaymentMethod,
    Subscription,
    TaxRule,
    Transaction,
    UsageLog,
)
from app.modules.billing.schemas import (
    CouponCreate,
    CouponUpdate,
    CreditNoteCreate,
    InvoiceCreate,
    LicenseCreate,
    PaymentCreate,
    PaymentMethodCreate,
    PlanCreate,
    PlanUpdate,
    SubscriptionCreate,
    SubscriptionUpdate,
    TaxRuleCreate,
    UsageLogCreate,
)


# ─── Plan CRUD ─────────────────────────────────────────────────────────────────

async def list_plans(db: AsyncSession, active_only: bool = True) -> list[BillingPlan]:
    stmt = select(BillingPlan).order_by(BillingPlan.sort_order)
    if active_only:
        stmt = stmt.where(BillingPlan.is_active.is_(True))
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def get_plan_by_id(db: AsyncSession, plan_id: int) -> BillingPlan | None:
    result = await db.execute(select(BillingPlan).where(BillingPlan.id == plan_id))
    return result.scalars().first()


async def get_plan_by_slug(db: AsyncSession, slug: str) -> BillingPlan | None:
    result = await db.execute(select(BillingPlan).where(BillingPlan.slug == slug))
    return result.scalars().first()


async def create_plan(db: AsyncSession, plan_in: PlanCreate) -> BillingPlan:
    db_plan = BillingPlan(**plan_in.model_dump())
    db.add(db_plan)
    await db.flush()
    return db_plan


async def update_plan(db: AsyncSession, plan_id: int, plan_in: PlanUpdate) -> BillingPlan | None:
    db_plan = await get_plan_by_id(db, plan_id)
    if not db_plan:
        return None
    update_data = plan_in.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_plan, key, value)
    await db.flush()
    return db_plan


async def delete_plan(db: AsyncSession, plan_id: int) -> bool:
    result = await db.execute(delete(BillingPlan).where(BillingPlan.id == plan_id))
    return result.rowcount > 0


# ─── Subscription CRUD ─────────────────────────────────────────────────────────

async def get_subscription_by_org(db: AsyncSession, org_id: int) -> Subscription | None:
    result = await db.execute(
        select(Subscription)
        .where(Subscription.org_id == org_id)
        .order_by(Subscription.created_at.desc())
    )
    return result.scalars().first()


async def get_subscription_by_id(db: AsyncSession, sub_id: int) -> Subscription | None:
    result = await db.execute(select(Subscription).where(Subscription.id == sub_id))
    return result.scalars().first()


async def trial_used(db: AsyncSession, org_id: int, user_id: int | None) -> bool:
    """One free trial per organization and per person, or a new organization would mean a new trial."""
    earlier = await db.execute(
        select(Subscription.id).where(
            or_(Subscription.org_id == org_id, Subscription.created_by == user_id), Subscription.trial_end.is_not(None),
        ).limit(1)
    )
    return earlier.scalar_one_or_none() is not None


async def create_subscription(db: AsyncSession, sub_in: SubscriptionCreate, user_id: int | None = None) -> Subscription:
    now = datetime.now(timezone.utc)
    trial_days = 0
    plan = await get_plan_by_id(db, sub_in.plan_id)
    if plan and plan.is_trial:
        if not await trial_used(db, sub_in.org_id, user_id):
            trial_days = plan.trial_days

    period_start = now
    if trial_days > 0:
        period_start = now + timedelta(days=trial_days)

    cycle_days = 365 if sub_in.billing_cycle == "yearly" else 30
    period_end = period_start + timedelta(days=cycle_days)

    # Paid plans stay "incomplete" until the invoice is paid.
    needs_payment = trial_days == 0 and plan is not None and (plan.price_monthly > 0 or plan.price_yearly > 0)

    db_sub = Subscription(
        **sub_in.model_dump(exclude={"coupon_code"}),
        created_by=user_id,
        status="incomplete" if needs_payment else "trialing" if trial_days > 0 else "active",
        current_period_start=period_start,
        current_period_end=period_end,
        trial_start=now if trial_days > 0 else None,
        trial_end=now + timedelta(days=trial_days) if trial_days > 0 else None,
    )
    db.add(db_sub)
    await db.flush()

    # Create license
    license_key = f"GK-{uuid.uuid4().hex[:16].upper()}"
    db_license = License(
        org_id=sub_in.org_id,
        subscription_id=db_sub.id,
        license_key=license_key,
        license_type="organization",
        status="pending" if needs_payment else "active",
        activated_at=now,
        expires_at=period_end,
    )
    db.add(db_license)
    await db.flush()

    return db_sub


async def activate_subscription(db: AsyncSession, sub_id: int) -> None:
    """Add one paid period, after any time that is already paid or on trial."""
    result = await db.execute(
        select(Subscription).where(Subscription.id == sub_id).with_for_update().execution_options(populate_existing=True)
    )
    db_sub = result.scalars().first()
    if db_sub is None:
        return
    now = datetime.now(timezone.utc)
    trial_end = db_sub.trial_end if db_sub.status == "trialing" else None
    start = max(now, db_sub.paid_until or now, trial_end or now)
    db_sub.paid_until = start + timedelta(days=365 if db_sub.billing_cycle == "yearly" else 30)
    db_sub.current_period_start = start
    db_sub.current_period_end = db_sub.paid_until
    db_sub.status = "active"
    db_sub.canceled_at = None
    db_sub.cancel_at_period_end = False
    await db.execute(
        update(License).where(License.subscription_id == sub_id, License.status == "pending")
        .values(status="active", expires_at=db_sub.paid_until)
    )


async def update_subscription(db: AsyncSession, sub_id: int, sub_in: SubscriptionUpdate) -> Subscription | None:
    db_sub = await get_subscription_by_id(db, sub_id)
    if not db_sub:
        return None
    update_data = sub_in.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_sub, key, value)
    await db.flush()
    return db_sub


async def has_open_invoice(db: AsyncSession, sub: Subscription) -> bool:
    await db.refresh(sub, with_for_update=True)
    found = await db.execute(select(Invoice.id).where(Invoice.subscription_id == sub.id, Invoice.status == "open").limit(1))
    return found.scalar_one_or_none() is not None


async def cancel_subscription(db: AsyncSession, sub_id: int) -> Subscription | None:
    db_sub = await get_subscription_by_id(db, sub_id)
    if not db_sub:
        return None
    # What was never paid for ends now. Paid time and a running trial last to their end.
    now = datetime.now(timezone.utc)
    left = max(db_sub.paid_until or now, (db_sub.trial_end if db_sub.status == "trialing" else None) or now)
    if db_sub.status != "canceled":
        db_sub.status = "canceled" if left > now else "expired"
        db_sub.current_period_end = left
    db_sub.canceled_at = datetime.now(timezone.utc)
    db_sub.cancel_at_period_end = True
    await db.flush()
    return db_sub


async def pause_subscription(db: AsyncSession, sub_id: int) -> Subscription | None:
    db_sub = await get_subscription_by_id(db, sub_id)
    if not db_sub:
        return None
    db_sub.status = "paused"
    db_sub.paused_at = datetime.now(timezone.utc)
    await db.flush()
    return db_sub


async def resume_subscription(db: AsyncSession, sub_id: int) -> Subscription | None:
    db_sub = await get_subscription_by_id(db, sub_id)
    if not db_sub:
        return None
    db_sub.status = "active"
    db_sub.resumed_at = datetime.now(timezone.utc)
    db_sub.paused_at = None
    await db.flush()
    return db_sub


async def list_subscriptions(db: AsyncSession, status: str | None = None) -> list[Subscription]:
    stmt = select(Subscription).order_by(Subscription.created_at.desc())
    if status:
        stmt = stmt.where(Subscription.status == status)
    result = await db.execute(stmt)
    return list(result.scalars().all())


# ─── Invoice CRUD ──────────────────────────────────────────────────────────────

INVOICE_LOCK = 724001  # any fixed number, used for nothing else


async def generate_invoice_number(db: AsyncSession) -> str:
    now = datetime.now(timezone.utc)
    prefix = f"INV-{now.year}-{now.month:02d}"
    # Numbers must follow each other without gaps, so invoices are numbered one at a time.
    await db.execute(select(func.pg_advisory_xact_lock(INVOICE_LOCK)))
    number = cast(func.substr(Invoice.invoice_number, len(prefix) + 2), Integer)
    last = (await db.execute(select(func.max(number)).where(Invoice.invoice_number.like(f"{prefix}-%")))).scalar() or 0
    return f"{prefix}-{last + 1:03d}"


async def create_invoice(
    db: AsyncSession,
    org_id: int,
    subscription_id: int | None,
    plan: BillingPlan,
    billing_cycle: str = "monthly",
    coupon: Coupon | None = None,
    discount: float = 0.0,
    tax_rate: float = 18.0,
) -> Invoice:
    invoice_number = await generate_invoice_number(db)
    now = datetime.now(timezone.utc)

    price = plan.price_yearly if billing_cycle == "yearly" else plan.price_monthly
    subtotal = price

    after_discount = subtotal - discount
    tax_amount = after_discount * (tax_rate / 100.0)
    total = after_discount + tax_amount

    db_invoice = Invoice(
        org_id=org_id,
        subscription_id=subscription_id,
        invoice_number=invoice_number,
        status="open",
        subtotal=subtotal,
        tax_amount=tax_amount,
        discount_amount=discount,
        total_amount=total,
        amount_due=total,
        currency=plan.currency,
        issue_date=now,
        due_date=now + timedelta(days=30),
        coupon_id=coupon.id if coupon else None,
        discount_type=coupon.discount_type if coupon else None,
        discount_value=coupon.discount_value if coupon else None,
        tax_breakdown=[{"label": f"GST {tax_rate}%", "amount": round(tax_amount, 2)}],
    )
    db.add(db_invoice)
    await db.flush()
    return db_invoice


async def list_invoices(db: AsyncSession, org_id: int | None = None, status: str | None = None) -> list[Invoice]:
    stmt = select(Invoice).order_by(Invoice.issue_date.desc())
    if org_id:
        stmt = stmt.where(Invoice.org_id == org_id)
    if status:
        stmt = stmt.where(Invoice.status == status)
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def get_invoice_by_id(db: AsyncSession, invoice_id: int) -> Invoice | None:
    result = await db.execute(select(Invoice).where(Invoice.id == invoice_id))
    return result.scalars().first()


async def mark_invoice_paid(db: AsyncSession, invoice_id: int, amount: float) -> Invoice | None:
    db_invoice = (await db.execute(
        select(Invoice).where(Invoice.id == invoice_id).with_for_update().execution_options(populate_existing=True)
    )).scalars().first()
    if not db_invoice:
        return None
    db_invoice.amount_paid += amount
    if db_invoice.status == "paid":  # Paid twice: keep the record, give no second period.
        await db.flush()
        return db_invoice
    db_invoice.amount_due = max(0, db_invoice.total_amount - db_invoice.amount_paid)
    if db_invoice.amount_due <= 0:
        db_invoice.status = "paid"
        db_invoice.paid_at = datetime.now(timezone.utc)
        if db_invoice.subscription_id:
            await activate_subscription(db, db_invoice.subscription_id)
    await db.flush()
    return db_invoice


# ─── Payment CRUD ──────────────────────────────────────────────────────────────

async def create_payment(db: AsyncSession, payment_in: PaymentCreate) -> Payment:
    db_payment = Payment(
        **payment_in.model_dump(exclude={"payment_method_id"}),
        status="pending",
    )
    db.add(db_payment)
    await db.flush()
    return db_payment


async def get_payment_by_id(db: AsyncSession, payment_id: int) -> Payment | None:
    return await db.get(Payment, payment_id)


async def get_payment_by_gateway_id(
    db: AsyncSession, *, payment_id: str | None = None, order_id: str | None = None
) -> Payment | None:
    """Find our record from the gateway's own payment or order id."""
    if payment_id:
        stmt = select(Payment).where(Payment.gateway_payment_id == payment_id)
    elif order_id:
        stmt = select(Payment).where(Payment.gateway_order_id == order_id)
    else:
        return None
    return (await db.execute(stmt)).scalars().first()


async def update_payment_status(
    db: AsyncSession,
    payment_id: int,
    status: str,
    gateway_payment_id: str | None = None,
    failure_reason: str | None = None,
) -> Payment | None:
    result = await db.execute(select(Payment).where(Payment.id == payment_id))
    db_payment = result.scalars().first()
    if not db_payment:
        return None
    db_payment.status = status
    if gateway_payment_id:
        db_payment.gateway_payment_id = gateway_payment_id
    if failure_reason:
        db_payment.failure_reason = failure_reason
    await db.flush()
    return db_payment


async def list_payments(db: AsyncSession, org_id: int | None = None) -> list[Payment]:
    stmt = select(Payment).order_by(Payment.created_at.desc())
    if org_id:
        stmt = stmt.where(Payment.org_id == org_id)
    result = await db.execute(stmt)
    return list(result.scalars().all())


# ─── Payment Method CRUD ───────────────────────────────────────────────────────

async def list_payment_methods(db: AsyncSession, org_id: int) -> list[PaymentMethod]:
    result = await db.execute(
        select(PaymentMethod)
        .where(PaymentMethod.org_id == org_id, PaymentMethod.status == "active")
        .order_by(PaymentMethod.is_default.desc())
    )
    return list(result.scalars().all())


async def create_payment_method(db: AsyncSession, org_id: int, pm_in: PaymentMethodCreate) -> PaymentMethod:
    if pm_in.is_default:
        await db.execute(
            update(PaymentMethod)
            .where(PaymentMethod.org_id == org_id)
            .values(is_default=False)
        )
    db_pm = PaymentMethod(org_id=org_id, **pm_in.model_dump())
    db.add(db_pm)
    await db.flush()
    return db_pm


async def delete_payment_method(db: AsyncSession, pm_id: int, org_id: int) -> bool:
    result = await db.execute(
        delete(PaymentMethod).where(PaymentMethod.id == pm_id, PaymentMethod.org_id == org_id)
    )
    return result.rowcount > 0


# ─── Coupon CRUD ───────────────────────────────────────────────────────────────

async def list_coupons(db: AsyncSession, active_only: bool = False) -> list[Coupon]:
    stmt = select(Coupon).order_by(Coupon.created_at.desc())
    if active_only:
        stmt = stmt.where(Coupon.is_active.is_(True))
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def get_coupon_by_code(db: AsyncSession, code: str) -> Coupon | None:
    # Locked until the invoice is saved, so the last use goes to one invoice only.
    result = await db.execute(select(Coupon).where(Coupon.code == code).with_for_update())
    return result.scalars().first()


async def create_coupon(db: AsyncSession, coupon_in: CouponCreate) -> Coupon:
    db_coupon = Coupon(**coupon_in.model_dump())
    db.add(db_coupon)
    await db.flush()
    return db_coupon


async def update_coupon(db: AsyncSession, coupon_id: int, coupon_in: CouponUpdate) -> Coupon | None:
    result = await db.execute(select(Coupon).where(Coupon.id == coupon_id))
    db_coupon = result.scalars().first()
    if not db_coupon:
        return None
    update_data = coupon_in.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_coupon, key, value)
    await db.flush()
    return db_coupon


async def validate_coupon(
    db: AsyncSession,
    code: str,
    org_id: int,
    plan_id: int | None = None,
    amount: float | None = None,
) -> tuple[bool, Coupon | None, float, str | None]:
    coupon = await get_coupon_by_code(db, code)
    if not coupon:
        return False, None, 0.0, "Coupon not found"
    if not coupon.is_active:
        return False, coupon, 0.0, "Coupon is inactive"
    now = datetime.now(timezone.utc)
    if coupon.valid_from and now < coupon.valid_from:
        return False, coupon, 0.0, "Coupon is not yet valid"
    if coupon.valid_until and now > coupon.valid_until:
        return False, coupon, 0.0, "Coupon has expired"
    if coupon.max_redemptions and coupon.redemption_count >= coupon.max_redemptions:
        return False, coupon, 0.0, "Coupon redemption limit reached"

    # Check per-user limit
    existing = await db.execute(
        select(func.count(CouponRedemption.id))
        .where(CouponRedemption.coupon_id == coupon.id, CouponRedemption.org_id == org_id)
    )
    user_count = existing.scalar() or 0
    if user_count >= coupon.per_user_limit:
        return False, coupon, 0.0, "You have already used this coupon"

    # Check plan applicability
    if coupon.applicable_plans:
        plan = await get_plan_by_id(db, plan_id) if plan_id else None
        if plan is None or plan.slug not in coupon.applicable_plans:
            return False, coupon, 0.0, "Coupon not applicable to this plan"

    # Check minimum amount
    if coupon.min_amount and amount is not None and amount < coupon.min_amount:
        return False, coupon, 0.0, f"Minimum amount required: {coupon.min_amount}"

    # Calculate discount
    discount = 0.0
    if amount:
        if coupon.discount_type == "percentage":
            discount = amount * (coupon.discount_value / 100.0)
            if coupon.max_discount:
                discount = min(discount, coupon.max_discount)
        else:
            discount = coupon.discount_value
        discount = min(max(discount, 0.0), amount)

    return True, coupon, discount, None


async def redeem_coupon(db: AsyncSession, coupon_id: int, org_id: int, user_id: int | None, invoice_id: int | None, discount: float) -> CouponRedemption:
    db_redemption = CouponRedemption(
        coupon_id=coupon_id,
        org_id=org_id,
        user_id=user_id,
        invoice_id=invoice_id,
        discount_applied=discount,
    )
    db.add(db_redemption)

    # Increment redemption count
    await db.execute(
        update(Coupon).where(Coupon.id == coupon_id).values(redemption_count=Coupon.redemption_count + 1)
    )
    await db.flush()
    return db_redemption


# ─── License CRUD ──────────────────────────────────────────────────────────────

async def list_licenses(db: AsyncSession, org_id: int | None = None) -> list[License]:
    stmt = select(License).order_by(License.created_at.desc())
    if org_id:
        stmt = stmt.where(License.org_id == org_id)
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def get_license_by_key(db: AsyncSession, license_key: str) -> License | None:
    result = await db.execute(select(License).where(License.license_key == license_key))
    return result.scalars().first()


async def activate_license(db: AsyncSession, license_key: str) -> License | None:
    db_license = await get_license_by_key(db, license_key)
    if not db_license:
        return None
    db_license.status = "active"
    db_license.activated_at = datetime.now(timezone.utc)
    await db.flush()
    return db_license


async def suspend_license(db: AsyncSession, license_key: str) -> License | None:
    db_license = await get_license_by_key(db, license_key)
    if not db_license:
        return None
    db_license.status = "suspended"
    db_license.suspended_at = datetime.now(timezone.utc)
    await db.flush()
    return db_license


# ─── Usage CRUD ────────────────────────────────────────────────────────────────

async def record_usage(db: AsyncSession, usage_in: UsageLogCreate) -> UsageLog:
    db_usage = UsageLog(**usage_in.model_dump())
    db.add(db_usage)
    await db.flush()
    return db_usage


async def get_usage_for_org(
    db: AsyncSession,
    org_id: int,
    metric: str | None = None,
    period_type: str = "monthly",
    start_date: datetime | None = None,
    end_date: datetime | None = None,
) -> list[UsageLog]:
    stmt = select(UsageLog).where(UsageLog.org_id == org_id, UsageLog.period_type == period_type)
    if metric:
        stmt = stmt.where(UsageLog.metric == metric)
    if start_date:
        stmt = stmt.where(UsageLog.period_start >= start_date)
    if end_date:
        stmt = stmt.where(UsageLog.period_end <= end_date)
    stmt = stmt.order_by(UsageLog.period_start.desc())
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def get_current_usage_totals(db: AsyncSession, org_id: int, period_start: datetime) -> dict[str, int]:
    result = await db.execute(
        select(UsageLog.metric, func.sum(UsageLog.quantity))
        .where(UsageLog.org_id == org_id, UsageLog.period_start >= period_start)
        .group_by(UsageLog.metric)
    )
    return {row[0]: row[1] or 0 for row in result.all()}


# ─── Tax Rule CRUD ─────────────────────────────────────────────────────────────

async def list_tax_rules(db: AsyncSession, country: str | None = None) -> list[TaxRule]:
    stmt = select(TaxRule).order_by(TaxRule.priority.desc())
    if country:
        stmt = stmt.where(TaxRule.country == country)
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def get_applicable_tax_rate(db: AsyncSession, country: str = "IN", state: str | None = None) -> float:
    stmt = select(TaxRule).where(TaxRule.is_active.is_(True), TaxRule.country == country)
    if state:
        stmt = stmt.where((TaxRule.state == state) | (TaxRule.state.is_(None)))
    stmt = stmt.order_by(TaxRule.priority.desc())
    result = await db.execute(stmt)
    rules = result.scalars().all()
    if rules:
        return rules[0].rate
    return 0.0


async def create_tax_rule(db: AsyncSession, tax_in: TaxRuleCreate) -> TaxRule:
    db_tax = TaxRule(**tax_in.model_dump())
    db.add(db_tax)
    await db.flush()
    return db_tax


# ─── Transaction CRUD ──────────────────────────────────────────────────────────

async def create_transaction(db: AsyncSession, org_id: int, type_: str, amount: float, invoice_id: int | None = None, payment_id: int | None = None, description: str | None = None) -> Transaction:
    db_txn = Transaction(
        org_id=org_id,
        invoice_id=invoice_id,
        payment_id=payment_id,
        type=type_,
        amount=amount,
        description=description,
    )
    db.add(db_txn)
    await db.flush()
    return db_txn


async def list_transactions(db: AsyncSession, org_id: int | None = None) -> list[Transaction]:
    stmt = select(Transaction).order_by(Transaction.created_at.desc())
    if org_id:
        stmt = stmt.where(Transaction.org_id == org_id)
    result = await db.execute(stmt)
    return list(result.scalars().all())


# ─── Credit Note CRUD ─────────────────────────────────────────────────────────

async def create_credit_note(db: AsyncSession, cn_in: CreditNoteCreate) -> CreditNote:
    now = datetime.now(timezone.utc)
    prefix = f"CN-{now.year}-{now.month:02d}"
    result = await db.execute(
        select(func.count(CreditNote.id)).where(CreditNote.credit_note_number.like(f"{prefix}%"))
    )
    count = result.scalar() or 0
    cn_number = f"{prefix}-{count + 1:03d}"

    db_cn = CreditNote(
        **cn_in.model_dump(),
        credit_note_number=cn_number,
    )
    db.add(db_cn)
    await db.flush()
    return db_cn


async def list_credit_notes(db: AsyncSession, org_id: int | None = None) -> list[CreditNote]:
    stmt = select(CreditNote).order_by(CreditNote.issued_at.desc())
    if org_id:
        stmt = stmt.where(CreditNote.org_id == org_id)
    result = await db.execute(stmt)
    return list(result.scalars().all())


# ─── Admin / Reporting ─────────────────────────────────────────────────────────

async def get_billing_stats(db: AsyncSession) -> dict:
    total_subs = await db.execute(select(func.count(Subscription.id)))
    active_subs = await db.execute(select(func.count(Subscription.id)).where(Subscription.status == "active"))
    trialing_subs = await db.execute(select(func.count(Subscription.id)).where(Subscription.status == "trialing"))
    canceled_subs = await db.execute(select(func.count(Subscription.id)).where(Subscription.status == "canceled"))

    total_invoices = await db.execute(select(func.count(Invoice.id)))
    paid_invoices = await db.execute(select(func.count(Invoice.id)).where(Invoice.status == "paid"))
    overdue_invoices = await db.execute(select(func.count(Invoice.id)).where(Invoice.status == "overdue"))

    total_rev = await db.execute(select(func.coalesce(func.sum(Payment.amount), 0)).where(Payment.status == "succeeded"))
    pending_rev = await db.execute(select(func.coalesce(func.sum(Invoice.amount_due), 0)).where(Invoice.status.in_(["open", "overdue"])))
    failed_payments = await db.execute(select(func.count(Payment.id)).where(Payment.status == "failed"))

    return {
        "total_subscriptions": total_subs.scalar() or 0,
        "active_subscriptions": active_subs.scalar() or 0,
        "trialing_subscriptions": trialing_subs.scalar() or 0,
        "canceled_subscriptions": canceled_subs.scalar() or 0,
        "total_invoices": total_invoices.scalar() or 0,
        "paid_invoices": paid_invoices.scalar() or 0,
        "overdue_invoices": overdue_invoices.scalar() or 0,
        "total_revenue": total_rev.scalar() or 0.0,
        "pending_revenue": pending_rev.scalar() or 0.0,
        "failed_payments": failed_payments.scalar() or 0,
    }


async def get_revenue_metrics(db: AsyncSession) -> dict:
    # MRR = sum of active subscription plan prices (monthly)
    mrr_result = await db.execute(
        select(func.coalesce(func.sum(BillingPlan.price_monthly), 0))
        .join(Subscription, Subscription.plan_id == BillingPlan.id)
        .where(Subscription.status.in_(["active", "trialing"]))
    )
    mrr = mrr_result.scalar() or 0.0

    arr = mrr * 12

    total_revenue_result = await db.execute(
        select(func.coalesce(func.sum(Payment.amount), 0)).where(Payment.status == "succeeded")
    )
    total_revenue = total_revenue_result.scalar() or 0.0

    refunds_result = await db.execute(
        select(func.coalesce(func.sum(Transaction.amount), 0)).where(Transaction.type == "refund")
    )
    total_refunds = refunds_result.scalar() or 0.0

    customer_count_result = await db.execute(
        select(func.count(func.distinct(Subscription.org_id))).where(Subscription.status.in_(["active", "trialing"]))
    )
    customer_count = customer_count_result.scalar() or 0

    arpu = (total_revenue / customer_count) if customer_count > 0 else 0.0

    # Plan distribution
    plan_dist_result = await db.execute(
        select(BillingPlan.name, func.count(Subscription.id))
        .join(Subscription, Subscription.plan_id == BillingPlan.id)
        .where(Subscription.status.in_(["active", "trialing"]))
        .group_by(BillingPlan.name)
    )
    plan_distribution = {row[0]: row[1] for row in plan_dist_result.all()}

    # Payment success rate
    total_payments = await db.execute(select(func.count(Payment.id)))
    succeeded_payments = await db.execute(select(func.count(Payment.id)).where(Payment.status == "succeeded"))
    tp = total_payments.scalar() or 0
    sp = succeeded_payments.scalar() or 0
    payment_success_rate = (sp / tp * 100.0) if tp > 0 else 0.0

    return {
        "mrr": mrr,
        "arr": arr,
        "total_revenue": total_revenue,
        "total_refunds": total_refunds,
        "net_revenue": total_revenue - total_refunds,
        "customer_count": customer_count,
        "arpu": arpu,
        "churn_rate": 0.0,  # TODO: calculate from historical data
        "renewal_rate": 0.0,  # TODO: calculate from renewal data
        "payment_success_rate": payment_success_rate,
        "plan_distribution": plan_distribution,
        "revenue_by_period": [],  # TODO: aggregate by month
    }
