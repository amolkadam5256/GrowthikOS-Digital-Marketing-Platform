"""Phase 5 – Payment gateway services for Stripe and Razorpay.

Provides a unified interface for:
  - Creating payment intents / orders
  - Verifying webhook signatures
  - Processing refunds
  - Managing customers
"""

from __future__ import annotations

import hashlib
import hmac
import json
import logging
from typing import Any

from app.core.config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()


# ─── Stripe Service ────────────────────────────────────────────────────────────

class StripeService:
    """Wrapper around Stripe Python SDK for payment operations."""

    def __init__(self):
        self._client = None

    @property
    def client(self):
        if self._client is None and settings.STRIPE_SECRET_KEY:
            try:
                import stripe
                stripe.api_key = settings.STRIPE_SECRET_KEY
                self._client = stripe
            except ImportError:
                logger.warning("stripe package not installed")
        return self._client

    @property
    def is_configured(self) -> bool:
        return bool(settings.STRIPE_SECRET_KEY)

    def create_customer(self, email: str, name: str | None = None, metadata: dict | None = None) -> dict:
        if not self.client:
            return self._demo_customer(email, name)
        params: dict[str, Any] = {"email": email}
        if name:
            params["name"] = name
        if metadata:
            params["metadata"] = metadata
        customer = self.client.Customer.create(**params)
        return {"id": customer.id, "email": customer.email}

    def create_payment_intent(
        self,
        amount: float,
        currency: str = "inr",
        customer_id: str | None = None,
        payment_method_types: list[str] | None = None,
        metadata: dict | None = None,
    ) -> dict:
        if not self.client:
            return self._demo_payment_intent(amount, currency)
        # Stripe expects amount in smallest currency unit (paise for INR)
        amount_minor = int(amount * 100) if currency.lower() in ("inr", "usd", "eur", "gbp") else int(amount)
        params: dict[str, Any] = {
            "amount": amount_minor,
            "currency": currency.lower(),
            "automatic_payment_methods": {"enabled": True},
        }
        if customer_id:
            params["customer"] = customer_id
        if payment_method_types:
            params.pop("automatic_payment_methods", None)
            params["payment_method_types"] = payment_method_types
        if metadata:
            params["metadata"] = metadata

        intent = self.client.PaymentIntent.create(**params)
        return {
            "id": intent.id,
            "client_secret": intent.client_secret,
            "amount": amount,
            "currency": currency,
            "status": intent.status,
        }

    def is_payment_succeeded(self, payment_intent_id: str) -> bool:
        """Ask Stripe itself whether a payment went through."""
        if not self.client:
            return settings.is_development
        try:
            return self.client.PaymentIntent.retrieve(payment_intent_id).status == "succeeded"
        except Exception as e:
            logger.error("Stripe payment lookup failed: %s", e)
            return False

    def create_refund(self, payment_intent_id: str, amount: float | None = None, currency: str = "inr") -> dict:
        if not self.client:
            return self._demo_refund(payment_intent_id, amount)
        params: dict[str, Any] = {"payment_intent": payment_intent_id}
        if amount:
            amount_minor = int(amount * 100) if currency.lower() in ("inr", "usd", "eur", "gbp") else int(amount)
            params["amount"] = amount_minor
        refund = self.client.Refund.create(**params)
        return {"id": refund.id, "status": refund.status, "amount": amount}

    def verify_webhook_signature(self, payload: bytes, sig_header: str) -> dict | None:
        if not self.client or not settings.STRIPE_WEBHOOK_SECRET:
            return None
        try:
            event = self.client.Webhook.construct_event(payload, sig_header, settings.STRIPE_WEBHOOK_SECRET)
            return event.to_dict()
        except Exception as e:
            logger.error("Stripe webhook verification failed: %s", e)
            return None

    def create_subscription(
        self,
        customer_id: str,
        price_id: str,
        trial_days: int = 0,
        metadata: dict | None = None,
    ) -> dict:
        if not self.client:
            return self._demo_subscription(customer_id, price_id)
        params: dict[str, Any] = {
            "customer": customer_id,
            "items": [{"price": price_id}],
        }
        if trial_days > 0:
            params["trial_period_days"] = trial_days
        if metadata:
            params["metadata"] = metadata
        sub = self.client.Subscription.create(**params)
        return {"id": sub.id, "status": sub.status, "current_period_end": sub.current_period_end}

    def cancel_subscription(self, subscription_id: str) -> dict:
        if not self.client:
            return {"id": subscription_id, "status": "canceled"}
        sub = self.client.Subscription.cancel(subscription_id)
        return {"id": sub.id, "status": sub.status}

    # Demo fallbacks
    def _demo_customer(self, email: str, name: str | None) -> dict:
        return {"id": f"cus_demo_{hashlib.md5(email.encode()).hexdigest()[:8]}", "email": email}

    def _demo_payment_intent(self, amount: float, currency: str) -> dict:
        import uuid
        pi_id = f"pi_demo_{uuid.uuid4().hex[:12]}"
        return {
            "id": pi_id,
            "client_secret": f"{pi_id}_secret_demo",
            "amount": amount,
            "currency": currency,
            "status": "requires_payment_method",
        }

    def _demo_refund(self, pi_id: str, amount: float | None) -> dict:
        return {"id": f"re_demo_{pi_id[-8:]}", "status": "succeeded", "amount": amount}

    def _demo_subscription(self, customer_id: str, price_id: str) -> dict:
        import uuid
        return {"id": f"sub_demo_{uuid.uuid4().hex[:12]}", "status": "active", "current_period_end": 0}


# ─── Razorpay Service ─────────────────────────────────────────────────────────

class RazorpayService:
    """Wrapper around Razorpay Python SDK for payment operations."""

    def __init__(self):
        self._client = None

    @property
    def client(self):
        if self._client is None and settings.RAZORPAY_KEY_ID and settings.RAZORPAY_KEY_SECRET:
            try:
                import razorpay
                self._client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))
            except ImportError:
                logger.warning("razorpay package not installed")
        return self._client

    @property
    def is_configured(self) -> bool:
        return bool(settings.RAZORPAY_KEY_ID and settings.RAZORPAY_KEY_SECRET)

    def create_order(self, amount: float, currency: str = "INR", receipt: str | None = None, notes: dict | None = None) -> dict:
        if not self.client:
            return self._demo_order(amount, currency)
        amount_paise = int(amount * 100)
        params: dict[str, Any] = {
            "amount": amount_paise,
            "currency": currency.upper(),
            "receipt": receipt or "billing_invoice",
        }
        if notes:
            params["notes"] = notes
        order = self.client.order.create(data=params)
        return {
            "id": order["id"],
            "amount": amount,
            "currency": currency.upper(),
            "status": order.get("status", "created"),
        }

    def verify_payment_signature(self, order_id: str, payment_id: str, signature: str) -> bool:
        if not self.client:
            return self._demo_verify(order_id, payment_id, signature)
        try:
            self.client.utility.verify_payment_signature({
                "razorpay_order_id": order_id,
                "razorpay_payment_id": payment_id,
                "razorpay_signature": signature,
            })
            return True
        except Exception as e:
            logger.error("Razorpay signature verification failed: %s", e)
            return False

    def verify_webhook_signature(self, payload: bytes, signature: str) -> dict | None:
        if not settings.RAZORPAY_WEBHOOK_SECRET:
            return None
        expected = hmac.new(
            settings.RAZORPAY_WEBHOOK_SECRET.encode(),
            payload,
            hashlib.sha256,
        ).hexdigest()
        if not hmac.compare_digest(expected, signature):
            logger.error("Razorpay webhook signature mismatch")
            return None
        try:
            return json.loads(payload)
        except json.JSONDecodeError:
            return None

    def create_refund(self, payment_id: str, amount: float | None = None) -> dict:
        if not self.client:
            return self._demo_refund(payment_id, amount)
        params: dict[str, Any] = {}
        if amount:
            params["amount"] = int(amount * 100)
        refund = self.client.payment.refund(payment_id, params)
        return {"id": refund["id"], "status": refund.get("status", "processed"), "amount": amount}

    def create_subscription(self, plan_id: str, total_count: int, notes: dict | None = None) -> dict:
        if not self.client:
            return self._demo_subscription(plan_id)
        params: dict[str, Any] = {
            "plan_id": plan_id,
            "total_count": total_count,
        }
        if notes:
            params["notes"] = notes
        sub = self.client.subscription.create(params)
        return {"id": sub["id"], "status": sub.get("status", "created")}

    def cancel_subscription(self, subscription_id: str) -> dict:
        if not self.client:
            return {"id": subscription_id, "status": "cancelled"}
        sub = self.client.subscription.cancel(subscription_id)
        return {"id": sub["id"], "status": sub.get("status", "cancelled")}

    # Demo fallbacks
    def _demo_order(self, amount: float, currency: str) -> dict:
        import uuid
        return {
            "id": f"order_demo_{uuid.uuid4().hex[:12]}",
            "amount": amount,
            "currency": currency.upper(),
            "status": "created",
        }

    def _demo_verify(self, order_id: str, payment_id: str, signature: str) -> bool:
        return settings.is_development  # demo payments only exist on a developer machine

    def _demo_refund(self, payment_id: str, amount: float | None) -> dict:
        return {"id": f"rfnd_demo_{payment_id[-8:]}", "status": "processed", "amount": amount}

    def _demo_subscription(self, plan_id: str) -> dict:
        import uuid
        return {"id": f"sub_demo_{uuid.uuid4().hex[:12]}", "status": "active"}


# ─── Unified Payment Gateway ──────────────────────────────────────────────────

stripe_service = StripeService()
razorpay_service = RazorpayService()


def get_payment_gateway(gateway: str):
    """Return the appropriate payment gateway service."""
    if gateway == "stripe":
        return stripe_service
    elif gateway == "razorpay":
        return razorpay_service
    raise ValueError(f"Unknown payment gateway: {gateway}")


def get_preferred_gateway() -> str:
    """Return the preferred gateway based on configuration."""
    if stripe_service.is_configured:
        return "stripe"
    if razorpay_service.is_configured:
        return "razorpay"
    return "stripe"  # Default to stripe (demo mode)
