"""Phase 5 – Billing API endpoints.

Routers:
  - /billing/plans         – Plan management
  - /billing/subscriptions – Subscription lifecycle
  - /billing/invoices      – Invoice management
  - /billing/payments      – Payment processing
  - /billing/payment-methods – Saved payment methods
  - /billing/coupons       – Coupon management
  - /billing/licenses      – License engine
  - /billing/usage         – Usage metering
  - /billing/dashboard     – Billing dashboard overview
  - /billing/webhooks      – Payment gateway webhooks
  - /billing/admin         – Admin billing panel
"""

from __future__ import annotations

import logging
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import (
    current_org,
    ensure_org_access,
    get_current_active_superuser,
    get_current_active_user,
    require_platform,
)
from app.core.config import get_settings
from app.database.session import get_db
from app.modules.billing import crud, schemas
from app.modules.billing.entitlements import lock_user
from app.modules.billing.models import BillingPlan, Payment
from app.modules.billing.gateways import (
    stripe_service,
    razorpay_service,
)
from app.modules.users.models import User

logger = logging.getLogger(__name__)

router = APIRouter()
settings = get_settings()

BILLING = "billing.manage"


# ─── Plans ─────────────────────────────────────────────────────────────────────

@router.get("/plans", response_model=list[schemas.PlanInDB])
async def list_plans(
    active_only: bool = Query(True),
    db: AsyncSession = Depends(get_db),
):
    """List all available billing plans."""
    return await crud.list_plans(db, active_only=active_only)


@router.get("/plans/{plan_id}", response_model=schemas.PlanInDB)
async def get_plan(
    plan_id: int,
    db: AsyncSession = Depends(get_db),
):
    plan = await crud.get_plan_by_id(db, plan_id)
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")
    return plan


@router.post("/plans", response_model=schemas.PlanInDB, status_code=201)
async def create_plan(
    plan_in: schemas.PlanCreate,
    admin: User = Depends(get_current_active_superuser),
    db: AsyncSession = Depends(get_db),
):
    """Create a new billing plan (admin only)."""
    return await crud.create_plan(db, plan_in)


@router.patch("/plans/{plan_id}", response_model=schemas.PlanInDB)
async def update_plan(
    plan_id: int,
    plan_in: schemas.PlanUpdate,
    admin: User = Depends(get_current_active_superuser),
    db: AsyncSession = Depends(get_db),
):
    """Update a billing plan (admin only)."""
    plan = await crud.update_plan(db, plan_id, plan_in)
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")
    return plan


def _price(plan: BillingPlan, cycle: str) -> float:
    """Price of one period. A paid plan without a price for this cycle is not for sale."""
    price = plan.price_yearly if cycle == "yearly" else plan.price_monthly
    if price <= 0 and max(plan.price_monthly, plan.price_yearly) > 0:
        raise HTTPException(status_code=400, detail=f"This plan has no {cycle} price.")
    return price


# ─── Subscriptions ─────────────────────────────────────────────────────────────

@router.get("/subscriptions/me", response_model=schemas.SubscriptionWithPlan)
async def get_my_subscription(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get the current user's organization subscription."""
    org_id = await current_org(db, user, "billing.read")
    sub = await crud.get_subscription_by_org(db, org_id)
    if not sub:
        raise HTTPException(status_code=404, detail="No active subscription found")
    plan = await crud.get_plan_by_id(db, sub.plan_id)
    result = schemas.SubscriptionWithPlan.model_validate(sub)
    if plan:
        result.plan = schemas.PlanInDB.model_validate(plan)
    return result


@router.post("/subscriptions", response_model=schemas.SubscriptionInDB, status_code=201)
async def create_subscription(
    sub_in: schemas.SubscriptionCreate,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new subscription for an organization."""
    plan = await crud.get_plan_by_id(db, sub_in.plan_id)
    if not plan or not plan.is_active:
        raise HTTPException(status_code=404, detail="Plan not found")
    await ensure_org_access(db, user, sub_in.org_id, BILLING)
    price = _price(plan, sub_in.billing_cycle)
    await lock_user(db, user.id)

    # Validate coupon if provided
    coupon = None
    if sub_in.coupon_code:
        valid, coupon, _, error = await crud.validate_coupon(db, sub_in.coupon_code, sub_in.org_id, plan.id, price)
        if not valid:
            raise HTTPException(status_code=400, detail=error or "Invalid coupon")

    return await crud.create_subscription(db, sub_in, user.id)


@router.patch("/subscriptions/{sub_id}", response_model=schemas.SubscriptionInDB)
async def update_subscription(
    sub_id: int,
    sub_in: schemas.SubscriptionUpdate,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update subscription settings."""
    existing = await crud.get_subscription_by_id(db, sub_id)
    if not existing:
        raise HTTPException(status_code=404, detail="Subscription not found")
    await ensure_org_access(db, user, existing.org_id, BILLING)
    changes = sub_in.model_dump(exclude_unset=True, exclude_none=True)
    if changes.keys() & {"plan_id", "billing_cycle"} and await crud.has_open_invoice(db, existing):
        # Otherwise a monthly invoice could pay for a year.
        raise HTTPException(status_code=409, detail="Pay the open invoice first, or cancel and start again.")
    if sub_in.plan_id is not None and sub_in.plan_id != existing.plan_id and not user.is_superuser:
        current = await crud.get_plan_by_id(db, existing.plan_id)
        target = await crud.get_plan_by_id(db, sub_in.plan_id)
        if not target or not target.is_active:
            raise HTTPException(status_code=404, detail="Plan not found")
        if not current or target.price_monthly > current.price_monthly or target.price_yearly > current.price_yearly:
            raise HTTPException(status_code=402, detail="Upgrades need a new subscription and payment.")
    sub = await crud.update_subscription(db, sub_id, schemas.SubscriptionUpdate(**changes))
    if not sub:
        raise HTTPException(status_code=404, detail="Subscription not found")
    return sub


@router.post("/subscriptions/{sub_id}/cancel", response_model=schemas.SubscriptionInDB)
async def cancel_subscription(
    sub_id: int,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Cancel a subscription."""
    existing = await crud.get_subscription_by_id(db, sub_id)
    if not existing:
        raise HTTPException(status_code=404, detail="Subscription not found")
    await ensure_org_access(db, user, existing.org_id, BILLING)
    sub = await crud.cancel_subscription(db, sub_id)
    if not sub:
        raise HTTPException(status_code=404, detail="Subscription not found")
    return sub


@router.post("/subscriptions/{sub_id}/pause", response_model=schemas.SubscriptionInDB)
async def pause_subscription(
    sub_id: int,
    admin: User = Depends(get_current_active_superuser),
    db: AsyncSession = Depends(get_db),
):
    """Pause a subscription (admin only)."""
    sub = await crud.pause_subscription(db, sub_id)
    if not sub:
        raise HTTPException(status_code=404, detail="Subscription not found")
    return sub


@router.post("/subscriptions/{sub_id}/resume", response_model=schemas.SubscriptionInDB)
async def resume_subscription(
    sub_id: int,
    admin: User = Depends(get_current_active_superuser),
    db: AsyncSession = Depends(get_db),
):
    """Resume a paused subscription (admin only)."""
    sub = await crud.resume_subscription(db, sub_id)
    if not sub:
        raise HTTPException(status_code=404, detail="Subscription not found")
    return sub


@router.get("/subscriptions", response_model=list[schemas.SubscriptionInDB])
async def list_subscriptions(
    status_filter: Optional[str] = Query(None, alias="status"),
    admin: User = Depends(require_platform("billing.read")),
    db: AsyncSession = Depends(get_db),
):
    """List all subscriptions (admin only)."""
    return await crud.list_subscriptions(db, status=status_filter)


# ─── Invoices ──────────────────────────────────────────────────────────────────

@router.get("/invoices", response_model=list[schemas.InvoiceInDB])
async def list_invoices(
    org_id: Optional[int] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List invoices for the user's organization."""
    if org_id is None:
        org_id = await current_org(db, user, "billing.read")
    else:
        await ensure_org_access(db, user, org_id, "billing.read")
    return await crud.list_invoices(db, org_id=org_id, status=status_filter)


@router.get("/invoices/{invoice_id}", response_model=schemas.InvoiceInDB)
async def get_invoice(
    invoice_id: int,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    invoice = await crud.get_invoice_by_id(db, invoice_id)
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")
    await ensure_org_access(db, user, invoice.org_id, "billing.read")
    return invoice


@router.post("/invoices/generate", response_model=schemas.InvoiceInDB, status_code=201)
async def generate_invoice(
    inv_in: schemas.InvoiceCreate,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Generate an invoice for the current subscription period."""
    await ensure_org_access(db, user, inv_in.org_id, BILLING)
    # An invoice for a subscription is always priced from that subscription's plan.
    if inv_in.subscription_id:
        sub = await crud.get_subscription_by_id(db, inv_in.subscription_id)
        if not sub or sub.org_id != inv_in.org_id:
            raise HTTPException(status_code=404, detail="Subscription not found")
    else:
        sub = await crud.get_subscription_by_org(db, inv_in.org_id)
    if not sub:
        raise HTTPException(status_code=400, detail="Choose a plan first.")
    # Locked, so the plan and the cycle cannot change while the invoice is made.
    await db.refresh(sub, with_for_update=True)
    plan = await crud.get_plan_by_id(db, sub.plan_id)
    price = _price(plan, sub.billing_cycle)

    coupon, discount = None, 0.0
    if inv_in.coupon_code:
        valid, coupon, discount, error = await crud.validate_coupon(db, inv_in.coupon_code, inv_in.org_id, plan.id, price)
        if not valid:
            raise HTTPException(status_code=400, detail=error or "Invalid coupon")

    tax_rate = await crud.get_applicable_tax_rate(db)
    invoice = await crud.create_invoice(
        db,
        org_id=inv_in.org_id,
        subscription_id=sub.id,
        plan=plan,
        billing_cycle=sub.billing_cycle,
        coupon=coupon,
        discount=discount,
        tax_rate=tax_rate,
    )
    if coupon:
        await crud.redeem_coupon(db, coupon.id, inv_in.org_id, user.id, invoice.id, discount)
    if invoice.amount_due <= 0:  # Fully covered by the coupon, so there is nothing to pay.
        await crud.mark_invoice_paid(db, invoice.id, 0)
    return invoice


# ─── Payments ──────────────────────────────────────────────────────────────────

@router.get("/payments", response_model=list[schemas.PaymentInDB])
async def list_payments(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await current_org(db, user, "billing.read")
    return await crud.list_payments(db, org_id=org_id)


@router.post("/payments/intent", response_model=schemas.PaymentIntentResponse)
async def create_payment_intent(
    req: schemas.PaymentIntentRequest,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a payment intent via Stripe or Razorpay."""
    invoice = await crud.get_invoice_by_id(db, req.invoice_id)
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")
    await ensure_org_access(db, user, invoice.org_id, BILLING)
    if invoice.amount_due <= 0:
        raise HTTPException(status_code=400, detail="Invoice has no amount due")

    service = stripe_service if req.payment_gateway == "stripe" else razorpay_service
    if not service.is_configured and not settings.is_development:
        raise HTTPException(status_code=503, detail="Online payments are not set up yet.")

    if req.payment_gateway == "stripe":
        result = stripe_service.create_payment_intent(
            amount=invoice.amount_due,
            currency=invoice.currency,
            metadata={"invoice_id": str(invoice.id), "org_id": str(invoice.org_id)},
        )
        # Create payment record
        payment = await crud.create_payment(
            db,
            schemas.PaymentCreate(
                org_id=invoice.org_id,
                invoice_id=invoice.id,
                subscription_id=invoice.subscription_id,
                amount=invoice.amount_due,
                currency=invoice.currency,
                payment_gateway="stripe",
                payment_method_type=req.payment_method_type,
            ),
        )
        payment.gateway_payment_id = result["id"]
        return schemas.PaymentIntentResponse(
            client_secret=result.get("client_secret"),
            gateway="stripe",
            amount=invoice.amount_due,
            currency=invoice.currency,
            publishable_key=stripe_service.client.publishable_key if stripe_service.client else "pk_test_demo",
        )
    else:
        result = razorpay_service.create_order(
            amount=invoice.amount_due,
            currency=invoice.currency,
            receipt=invoice.invoice_number,
            notes={"invoice_id": str(invoice.id), "org_id": str(invoice.org_id)},
        )
        payment = await crud.create_payment(
            db,
            schemas.PaymentCreate(
                org_id=invoice.org_id,
                invoice_id=invoice.id,
                subscription_id=invoice.subscription_id,
                amount=invoice.amount_due,
                currency=invoice.currency,
                payment_gateway="razorpay",
                payment_method_type=req.payment_method_type,
            ),
        )
        payment.gateway_order_id = result["id"]
        return schemas.PaymentIntentResponse(
            order_id=result.get("id"),
            gateway="razorpay",
            amount=invoice.amount_due,
            currency=invoice.currency,
            publishable_key=razorpay_service.client._key_id if razorpay_service.client else "rzp_test_demo",
        )


async def _confirm_payment(db: AsyncSession, payment: Payment, gateway_payment_id: str) -> None:
    """Record a payment the gateway has confirmed. Safe to call twice (callback + webhook)."""
    await db.flush()
    await db.refresh(payment, with_for_update=True)  # The callback and the webhook may arrive together.
    if payment.status == "succeeded":
        return
    await crud.update_payment_status(db, payment.id, "succeeded", gateway_payment_id=gateway_payment_id)
    if payment.invoice_id:
        await crud.mark_invoice_paid(db, payment.invoice_id, payment.amount)
    await crud.create_transaction(
        db,
        org_id=payment.org_id,
        type_="payment",
        amount=payment.amount,
        invoice_id=payment.invoice_id,
        payment_id=payment.id,
        description=f"Payment via {payment.payment_gateway}",
    )


@router.post("/payments/{payment_id}/verify")
async def verify_payment(
    payment_id: int,
    gateway_payment_id: str = Query(...),
    signature: Optional[str] = Query(None),
    order_id: Optional[str] = Query(None),
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Confirm a payment. The gateway, never the caller, decides whether it was paid."""
    payment = await crud.get_payment_by_id(db, payment_id)
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")
    await ensure_org_access(db, user, payment.org_id, BILLING)

    if payment.payment_gateway == "razorpay":
        verified = (
            bool(order_id and signature)
            and order_id == payment.gateway_order_id
            and razorpay_service.verify_payment_signature(order_id, gateway_payment_id, signature)
        )
    else:
        verified = (
            gateway_payment_id == payment.gateway_payment_id
            and stripe_service.is_payment_succeeded(gateway_payment_id)
        )
    if not verified:
        raise HTTPException(status_code=400, detail="Payment verification failed")

    await _confirm_payment(db, payment, gateway_payment_id)
    return {"status": "verified", "payment_id": payment_id}


# ─── Payment Methods ───────────────────────────────────────────────────────────

@router.get("/payment-methods", response_model=list[schemas.PaymentMethodInDB])
async def list_payment_methods(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await current_org(db, user, "billing.read")
    return await crud.list_payment_methods(db, org_id)


@router.post("/payment-methods", response_model=schemas.PaymentMethodInDB, status_code=201)
async def add_payment_method(
    pm_in: schemas.PaymentMethodCreate,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await current_org(db, user, "billing.manage")
    return await crud.create_payment_method(db, org_id, pm_in)


@router.delete("/payment-methods/{pm_id}", status_code=204)
async def remove_payment_method(
    pm_id: int,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await current_org(db, user, "billing.manage")
    deleted = await crud.delete_payment_method(db, pm_id, org_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Payment method not found")


# ─── Coupons ───────────────────────────────────────────────────────────────────

@router.post("/coupons/validate", response_model=schemas.CouponValidateResponse)
async def validate_coupon(
    req: schemas.CouponValidateRequest,
    db: AsyncSession = Depends(get_db),
):
    """Validate a coupon code."""
    valid, coupon, discount, error = await crud.validate_coupon(
        db, req.code, req.org_id, req.plan_id, req.amount
    )
    return schemas.CouponValidateResponse(
        valid=valid,
        coupon=schemas.CouponInDB.model_validate(coupon) if coupon else None,
        discount_amount=discount,
        error=error,
    )


@router.get("/coupons", response_model=list[schemas.CouponInDB])
async def list_coupons(
    active_only: bool = Query(False),
    admin: User = Depends(get_current_active_superuser),
    db: AsyncSession = Depends(get_db),
):
    return await crud.list_coupons(db, active_only=active_only)


@router.post("/coupons", response_model=schemas.CouponInDB, status_code=201)
async def create_coupon(
    coupon_in: schemas.CouponCreate,
    admin: User = Depends(get_current_active_superuser),
    db: AsyncSession = Depends(get_db),
):
    return await crud.create_coupon(db, coupon_in)


@router.patch("/coupons/{coupon_id}", response_model=schemas.CouponInDB)
async def update_coupon(
    coupon_id: int,
    coupon_in: schemas.CouponUpdate,
    admin: User = Depends(get_current_active_superuser),
    db: AsyncSession = Depends(get_db),
):
    coupon = await crud.update_coupon(db, coupon_id, coupon_in)
    if not coupon:
        raise HTTPException(status_code=404, detail="Coupon not found")
    return coupon


# ─── Licenses ──────────────────────────────────────────────────────────────────

@router.get("/licenses", response_model=list[schemas.LicenseInDB])
async def list_licenses(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await current_org(db, user, "billing.read")
    return await crud.list_licenses(db, org_id=org_id)


@router.post("/licenses/activate", response_model=schemas.LicenseActivateResponse)
async def activate_license(
    req: schemas.LicenseActivateRequest,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    license_obj = await crud.get_license_by_key(db, req.license_key)
    if not license_obj:
        raise HTTPException(status_code=404, detail="License not found")
    await ensure_org_access(db, user, license_obj.org_id, BILLING)
    if license_obj.status != "active":
        # pending = unpaid, suspended/expired = turned off by us: a key alone cannot undo that
        if not user.is_superuser:
            raise HTTPException(status_code=409, detail=f"License is {license_obj.status}.")
        license_obj = await crud.activate_license(db, req.license_key)
    return schemas.LicenseActivateResponse(
        license=schemas.LicenseInDB.model_validate(license_obj),
        status=license_obj.status,
    )


@router.post("/licenses/{license_key}/suspend", response_model=schemas.LicenseInDB)
async def suspend_license(
    license_key: str,
    admin: User = Depends(get_current_active_superuser),
    db: AsyncSession = Depends(get_db),
):
    license_obj = await crud.suspend_license(db, license_key)
    if not license_obj:
        raise HTTPException(status_code=404, detail="License not found")
    return license_obj


# ─── Usage ─────────────────────────────────────────────────────────────────────

@router.get("/usage", response_model=schemas.UsageDashboardResponse)
async def get_usage_dashboard(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get usage dashboard for the current organization."""
    org_id = await current_org(db, user, "billing.read")

    sub = await crud.get_subscription_by_org(db, org_id)
    plan = None
    if sub:
        plan = await crud.get_plan_by_id(db, sub.plan_id)

    now = datetime.now(timezone.utc)
    period_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    totals = await crud.get_current_usage_totals(db, org_id, period_start)

    metrics = []
    if plan:
        limit_map = {
            "api_calls": plan.api_calls_limit,
            "ai_tokens": plan.ai_credits_limit,
            "email_sends": plan.email_limit,
            "whatsapp_messages": plan.whatsapp_limit,
            "automation_runs": plan.automation_limit,
            "contacts": plan.crm_contacts_limit,
            "projects": plan.seo_projects_limit,
            "users": plan.max_users,
        }
        for metric_name, limit in limit_map.items():
            used = totals.get(metric_name, 0)
            metrics.append(schemas.UsageSummary(
                metric=metric_name,
                used=used,
                limit=limit,
                percentage=round((used / limit * 100) if limit > 0 else 0, 1),
                remaining=max(0, limit - used),
            ))

    return schemas.UsageDashboardResponse(
        org_id=org_id,
        period="current_month",
        metrics=metrics,
        billing_cycle=sub.billing_cycle if sub else "monthly",
        plan_name=plan.name if plan else "Free",
    )


@router.post("/usage/record", response_model=schemas.UsageLogInDB, status_code=201)
async def record_usage(
    usage_in: schemas.UsageLogCreate,
    admin: User = Depends(get_current_active_superuser),
    db: AsyncSession = Depends(get_db),
):
    """Record usage for an organization (admin or system)."""
    return await crud.record_usage(db, usage_in)


# ─── Billing Dashboard ────────────────────────────────────────────────────────

@router.get("/dashboard", response_model=schemas.BillingDashboardOverview)
async def get_billing_dashboard(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get complete billing dashboard overview for the organization."""
    org_id = await current_org(db, user, "billing.read")

    sub = await crud.get_subscription_by_org(db, org_id)
    plan = None
    if sub:
        plan = await crud.get_plan_by_id(db, sub.plan_id)

    invoices = await crud.list_invoices(db, org_id=org_id)
    recent_invoices = invoices[:5]
    payment_methods = await crud.list_payment_methods(db, org_id)

    total_spent = sum(inv.amount_paid for inv in invoices)
    outstanding = sum(inv.amount_due for inv in invoices if inv.status in ("open", "overdue"))

    # Usage
    now = datetime.now(timezone.utc)
    period_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    totals = await crud.get_current_usage_totals(db, org_id, period_start)
    usage_metrics = []
    if plan:
        limit_map = {
            "api_calls": (plan.api_calls_limit, "count"),
            "ai_tokens": (plan.ai_credits_limit, "tokens"),
            "email_sends": (plan.email_limit, "count"),
            "whatsapp_messages": (plan.whatsapp_limit, "count"),
        }
        for metric_name, (limit, unit) in limit_map.items():
            used = totals.get(metric_name, 0)
            usage_metrics.append(schemas.UsageSummary(
                metric=metric_name, used=used, limit=limit,
                percentage=round((used / limit * 100) if limit > 0 else 0, 1),
                unit=unit, remaining=max(0, limit - used),
            ))

    return schemas.BillingDashboardOverview(
        current_plan=schemas.PlanInDB.model_validate(plan) if plan else None,
        subscription=schemas.SubscriptionInDB.model_validate(sub) if sub else None,
        usage=usage_metrics,
        next_invoice=schemas.InvoiceInDB.model_validate(recent_invoices[0]) if recent_invoices else None,
        payment_methods=[schemas.PaymentMethodInDB.model_validate(pm) for pm in payment_methods],
        recent_invoices=[schemas.InvoiceInDB.model_validate(inv) for inv in recent_invoices],
        total_spent=total_spent,
        outstanding_amount=outstanding,
        trial_available=not await crud.trial_used(db, org_id, user.id),
    )


# ─── Webhooks ──────────────────────────────────────────────────────────────────

@router.post("/webhooks/stripe")
async def stripe_webhook(request: Request, db: AsyncSession = Depends(get_db)):
    """Handle Stripe webhook events."""
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature", "")

    event = stripe_service.verify_webhook_signature(payload, sig_header)
    if not event:
        raise HTTPException(status_code=400, detail="Invalid webhook signature")

    event_type = event.get("type", "")
    data = event.get("data", {}).get("object", {})

    logger.info("Stripe webhook: %s", event_type)

    if event_type == "payment_intent.succeeded":
        payment = await crud.get_payment_by_gateway_id(db, payment_id=data.get("id"))
        if payment:
            await _confirm_payment(db, payment, data["id"])
        else:
            logger.warning("Stripe payment %s matches no record", data.get("id"))
    elif event_type == "payment_intent.payment_failed":
        pi_id = data.get("id")
        logger.warning("Stripe payment failed: %s", pi_id)
    elif event_type == "customer.subscription.updated":
        sub_id = data.get("id")
        stripe_status = data.get("status")
        logger.info("Stripe subscription %s status: %s", sub_id, stripe_status)
    elif event_type == "invoice.payment_failed":
        logger.warning("Stripe invoice payment failed for customer %s", data.get("customer"))

    return {"received": True}


@router.post("/webhooks/razorpay")
async def razorpay_webhook(request: Request, db: AsyncSession = Depends(get_db)):
    """Handle Razorpay webhook events."""
    payload = await request.body()
    signature = request.headers.get("x-razorpay-signature", "")

    event = razorpay_service.verify_webhook_signature(payload, signature)
    if not event:
        raise HTTPException(status_code=400, detail="Invalid webhook signature")

    event_type = event.get("event", "")
    payload_data = event.get("payload", {})

    logger.info("Razorpay webhook: %s", event_type)

    if event_type == "payment.captured":
        payment_data = payload_data.get("payment", {}).get("entity", {})
        payment = await crud.get_payment_by_gateway_id(db, order_id=payment_data.get("order_id"))
        if payment:
            await _confirm_payment(db, payment, payment_data["id"])
        else:
            logger.warning("Razorpay payment %s matches no record", payment_data.get("id"))
    elif event_type == "payment.failed":
        payment_data = payload_data.get("payment", {}).get("entity", {})
        logger.warning("Razorpay payment failed: %s", payment_data.get("id"))
    elif event_type == "subscription.cancelled":
        sub_data = payload_data.get("subscription", {}).get("entity", {})
        logger.info("Razorpay subscription cancelled: %s", sub_data.get("id"))

    return {"received": True}


# ─── Admin Panel ───────────────────────────────────────────────────────────────

@router.get("/admin/stats", response_model=schemas.BillingStats)
async def get_billing_stats(
    admin: User = Depends(require_platform("billing.read")),
    db: AsyncSession = Depends(get_db),
):
    """Get billing statistics (admin only)."""
    stats = await crud.get_billing_stats(db)
    return schemas.BillingStats(**stats)


@router.get("/admin/revenue", response_model=schemas.RevenueMetrics)
async def get_revenue_metrics(
    admin: User = Depends(require_platform("billing.read")),
    db: AsyncSession = Depends(get_db),
):
    """Get revenue metrics (admin only)."""
    metrics = await crud.get_revenue_metrics(db)
    return schemas.RevenueMetrics(**metrics)


@router.get("/admin/transactions", response_model=list[schemas.TransactionInDB])
async def list_transactions(
    admin: User = Depends(require_platform("billing.read")),
    db: AsyncSession = Depends(get_db),
):
    return await crud.list_transactions(db)


# ─── Tax Rules ─────────────────────────────────────────────────────────────────

@router.get("/tax-rules", response_model=list[schemas.TaxRuleInDB])
async def list_tax_rules(
    country: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    return await crud.list_tax_rules(db, country=country)


@router.post("/tax-rules", response_model=schemas.TaxRuleInDB, status_code=201)
async def create_tax_rule(
    tax_in: schemas.TaxRuleCreate,
    admin: User = Depends(get_current_active_superuser),
    db: AsyncSession = Depends(get_db),
):
    return await crud.create_tax_rule(db, tax_in)


# ─── Credit Notes ──────────────────────────────────────────────────────────────

@router.get("/credit-notes", response_model=list[schemas.CreditNoteInDB])
async def list_credit_notes(
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = await current_org(db, user, "billing.read")
    return await crud.list_credit_notes(db, org_id=org_id)


@router.post("/credit-notes", response_model=schemas.CreditNoteInDB, status_code=201)
async def create_credit_note(
    cn_in: schemas.CreditNoteCreate,
    admin: User = Depends(get_current_active_superuser),
    db: AsyncSession = Depends(get_db),
):
    return await crud.create_credit_note(db, cn_in)
