"""One organization must never be able to read or change another one's data."""

import hashlib
import hmac

import pytest
from httpx import AsyncClient
from pydantic import ValidationError
from sqlalchemy import select

from app.core.config import Settings
from app.core.security import create_access_token, create_refresh_token
from app.modules.billing.models import BillingPlan, Payment, Subscription
from app.modules.dashboard.models import Notification
from app.modules.users.models import User

API = "/api/v1"
PASSWORD = "Str0ng-Test-Pass!"
counter = 0


async def new_user(client: AsyncClient, label: str) -> dict:
    global counter
    counter += 1
    email = f"{label}{counter}@example.com"
    res = await client.post(f"{API}/auth/signup", json={"email": email, "password": PASSWORD, "name": label})
    assert res.status_code == 201, res.text
    auth = {"Authorization": f"Bearer {create_access_token(email)}"}
    orgs = (await client.get(f"{API}/organizations/me", headers=auth)).json()
    return {"id": res.json()["id"], "email": email, "auth": auth, "org": orgs[0]["id"]}


@pytest.fixture
async def two_users(client: AsyncClient):
    return await new_user(client, "alice"), await new_user(client, "mallory")


async def make_plan(db_session, price: float) -> int:
    global counter
    counter += 1
    plan = BillingPlan(name=f"Plan {counter}", slug=f"plan-{counter}", price_monthly=price, price_yearly=price * 10)
    db_session.add(plan)
    await db_session.flush()
    return plan.id


async def test_every_private_route_needs_a_login(client: AsyncClient):
    for path in ["/modules/registry", "/organizations/me", "/billing/invoices", "/dashboard/tasks", "/roles/"]:
        assert (await client.get(API + path)).status_code == 401, path


async def test_outsider_cannot_touch_an_organization(client, two_users):
    alice, mallory = two_users
    base = f"{API}/organizations/{alice['org']}"
    h = mallory["auth"]
    assert (await client.get(base, headers=h)).status_code == 404
    assert (await client.patch(base, headers=h, json={"name": "Hacked"})).status_code == 404
    assert (await client.delete(base, headers=h)).status_code == 404
    assert (await client.get(f"{base}/members", headers=h)).status_code == 404
    assert (await client.delete(f"{base}/members/{alice['id']}", headers=h)).status_code == 404
    assert (await client.post(f"{base}/transfer-ownership?new_owner_id={mallory['id']}", headers=h)).status_code == 404
    invite = {"email": mallory["email"], "role": "admin"}
    assert (await client.post(f"{base}/invitations", headers=h, json=invite)).status_code == 404
    assert (await client.get(base, headers=alice["auth"])).status_code == 200


async def test_invitation_only_works_for_the_invited_email(client, two_users, db_session):
    from app.modules.identity.models import Invitation

    alice, mallory = two_users
    bob = await new_user(client, "bob")
    base = f"{API}/organizations/{alice['org']}"
    res = await client.post(f"{base}/invitations", headers=alice["auth"], json={"email": bob["email"]})
    assert res.status_code == 201, res.text
    token = (await db_session.execute(select(Invitation.token).where(Invitation.email == bob["email"]))).scalar_one()
    accept = f"{API}/organizations/invitations/accept"
    assert (await client.get(f"{API}/organizations/my-invitations", headers=bob["auth"])).status_code == 200
    assert (await client.post(accept, headers=mallory["auth"], json={"token": token})).status_code == 400
    assert (await client.post(accept, headers=bob["auth"], json={"token": token})).status_code == 200
    # A plain member may look, but not manage.
    assert (await client.get(f"{base}/members", headers=bob["auth"])).status_code == 200
    assert (await client.patch(base, headers=bob["auth"], json={"name": "x"})).status_code == 403


async def test_module_framework_is_scoped(client, two_users, db_session):
    alice, mallory = two_users
    settings_url = f"{API}/modules/1/settings?org_id={alice['org']}"
    assert (await client.get(settings_url, headers=mallory["auth"])).status_code == 404
    module = {"slug": "x", "name": "X", "short_name": "X", "category": "seo"}
    assert (await client.post(f"{API}/modules/registry", headers=mallory["auth"], json=module)).status_code == 403


async def test_dashboard_notification_belongs_to_its_owner(client, two_users, db_session):
    alice, mallory = two_users
    note = Notification(org_id=alice["org"], user_id=alice["id"], title="Private", message="For Alice")
    db_session.add(note)
    await db_session.flush()
    await client.delete(f"{API}/dashboard/notifications/{note.id}", headers=mallory["auth"])
    left = await db_session.execute(select(Notification.id).where(Notification.id == note.id))
    assert left.scalar_one_or_none() == note.id


async def test_payment_cannot_be_faked(client, two_users, db_session, monkeypatch):
    from app.modules.billing import gateways

    alice, mallory = two_users
    plan_id = await make_plan(db_session, 1999)
    body = {"org_id": alice["org"], "plan_id": plan_id}
    assert (await client.post(f"{API}/billing/subscriptions", headers=mallory["auth"], json=body)).status_code == 404
    sub = await client.post(f"{API}/billing/subscriptions", headers=alice["auth"], json=body)
    assert sub.status_code == 201, sub.text
    assert sub.json()["status"] == "incomplete"  # not active before payment

    sub_id = sub.json()["id"]
    inv = await client.post(
        f"{API}/billing/invoices/generate", headers=alice["auth"],
        json={"org_id": alice["org"], "subscription_id": sub_id},
    )
    assert inv.status_code == 201, inv.text
    inv_id = inv.json()["id"]
    assert (await client.get(f"{API}/billing/invoices/{inv_id}", headers=mallory["auth"])).status_code == 404

    intent = await client.post(
        f"{API}/billing/payments/intent", headers=alice["auth"],
        json={"invoice_id": inv_id, "payment_gateway": "razorpay"},
    )
    assert intent.status_code == 200, intent.text
    order_id = intent.json()["order_id"]
    payment = (await db_session.execute(select(Payment).where(Payment.invoice_id == inv_id))).scalar_one()

    secret = b"test-only"
    monkeypatch.setattr(
        gateways.razorpay_service, "verify_payment_signature",
        lambda o, p, s: hmac.compare_digest(hmac.new(secret, f"{o}|{p}".encode(), hashlib.sha256).hexdigest(), s),
    )
    url = f"{API}/billing/payments/{payment.id}/verify"
    good = {
        "gateway_payment_id": "pay_1", "order_id": order_id,
        "signature": hmac.new(secret, f"{order_id}|pay_1".encode(), hashlib.sha256).hexdigest(),
    }
    assert (await client.post(url, headers=mallory["auth"], params=good)).status_code == 404
    assert (await client.post(url, headers=alice["auth"], params={"gateway_payment_id": "pay_1"})).status_code == 400
    assert (await client.post(url, headers=alice["auth"], params={**good, "signature": "bad"})).status_code == 400
    assert (await client.post(url, headers=alice["auth"], params=good)).status_code == 200
    assert (await client.post(url, headers=alice["auth"], params=good)).status_code == 200  # repeat is harmless

    status = (await db_session.execute(select(Subscription.status).where(Subscription.id == sub_id))).scalar_one()
    assert status == "active"
    paid = (await client.get(f"{API}/billing/invoices/{inv_id}", headers=alice["auth"])).json()
    assert paid["status"] == "paid" and paid["amount_paid"] == paid["total_amount"]


async def test_no_free_upgrade(client, two_users, db_session):
    alice, _ = two_users
    free, pricey = await make_plan(db_session, 0), await make_plan(db_session, 9999)
    sub = await client.post(
        f"{API}/billing/subscriptions", headers=alice["auth"], json={"org_id": alice["org"], "plan_id": free}
    )
    assert sub.json()["status"] == "active"
    res = await client.patch(
        f"{API}/billing/subscriptions/{sub.json()['id']}", headers=alice["auth"], json={"plan_id": pricey}
    )
    assert res.status_code == 402


async def test_tokens_are_only_good_for_their_purpose(client, two_users, db_session):
    alice, _ = two_users
    me = f"{API}/users/me"
    refresh = {"Authorization": f"Bearer {create_refresh_token(alice['email'])}"}
    assert (await client.get(me, headers=refresh)).status_code == 401
    assert (await client.get(me, headers=alice["auth"])).status_code == 200

    reset = f"{API}/auth/reset-password"
    new = "Another-Str0ng-Pass!"
    access = alice["auth"]["Authorization"].split()[1]
    user = await db_session.get(User, alice["id"])
    verify_token = user.verification_token
    for token in (access, verify_token):
        assert (await client.post(reset, json={"token": token, "new_password": new})).status_code == 400
    await client.post(f"{API}/auth/forgot-password", json={"email": alice["email"]})
    good = {"token": user.verification_token, "new_password": new}
    assert (await client.post(reset, json=good)).status_code == 200
    assert (await client.post(reset, json=good)).status_code == 400  # one use only


async def test_refresh_token_rotates_and_logout_revokes(client, two_users):
    alice, _ = two_users
    login = {"email": alice["email"], "password": PASSWORD}
    first = (await client.post(f"{API}/auth/login/json", json=login)).json()["refresh_token"]
    res = await client.post(f"{API}/auth/refresh", json={"refresh_token": first})
    assert res.status_code == 200, res.text
    assert (await client.post(f"{API}/auth/refresh", json={"refresh_token": first})).status_code == 401
    second = res.json()["refresh_token"]
    out = await client.post(f"{API}/auth/logout")
    assert out.status_code == 204
    assert (await client.post(f"{API}/auth/refresh", json={"refresh_token": second})).status_code == 401


async def test_account_locks_after_repeated_wrong_passwords(client, two_users):
    alice, _ = two_users
    wrong = {"email": alice["email"], "password": "nope"}
    for _i in range(5):
        assert (await client.post(f"{API}/auth/login/json", json=wrong)).status_code == 401
    right = {"email": alice["email"], "password": PASSWORD}
    assert (await client.post(f"{API}/auth/login/json", json=right)).status_code == 423


async def test_mfa_never_pretends(client):
    res = await client.post(f"{API}/auth/mfa/verify", json={"code": "123456"})
    assert res.status_code in (422, 501)


def test_weak_secret_key_is_refused_in_production():
    with pytest.raises(ValidationError):
        Settings(_env_file=None, SECRET_KEY="", ENVIRONMENT="development")
    with pytest.raises(ValidationError):
        Settings(_env_file=None, SECRET_KEY="short", ENVIRONMENT="production")
