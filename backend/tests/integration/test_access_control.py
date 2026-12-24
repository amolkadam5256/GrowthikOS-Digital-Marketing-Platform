"""One organization must never be able to read or change another one's data."""

import hashlib
import hmac
from datetime import datetime, timedelta, timezone

import pytest
from httpx import AsyncClient
from pydantic import ValidationError
from sqlalchemy import select

from app.core import mailer
from app.core.config import Settings
from app.modules.billing.models import BillingPlan, Payment, Subscription
from app.modules.dashboard.models import Notification
from app.modules.users.models import User

API = "/api/v1"
PASSWORD = "Str0ng-Test-Pass!"
counter = 0


async def sign_in(client: AsyncClient, email: str, **extra) -> dict:
    """Sign in the way the mobile app does, which returns the tokens."""
    body = {"identifier": email, "password": PASSWORD, **extra}
    res = await client.post(f"{API}/auth/login/json", json=body, headers={"X-Client-Type": "mobile"})
    assert res.status_code == 200, res.text
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


async def give_plan(db_session, org: int, **limits) -> None:
    """Put an organization on a paid plan with these limits."""
    now = datetime.now(timezone.utc)
    plan = await db_session.get(BillingPlan, await make_plan(db_session, 999))
    for key, value in limits.items():
        setattr(plan, key, value)
    db_session.add(Subscription(
        org_id=org, plan_id=plan.id, status="active", billing_cycle="monthly",
        current_period_start=now, current_period_end=now + timedelta(days=30),
    ))
    await db_session.commit()


async def new_user(client: AsyncClient, label: str) -> dict:
    global counter
    counter += 1
    email = f"{label}{counter}@example.com"
    res = await client.post(f"{API}/auth/signup", json={"email": email, "password": PASSWORD, "name": label})
    assert res.status_code == 201, res.text
    auth = await sign_in(client, email)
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
    await give_plan(db_session, alice["org"], max_users=2)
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


async def test_tokens_are_only_good_for_their_purpose(client, db_session, monkeypatch):
    sent = {}
    monkeypatch.setattr(mailer, "email_is_configured", lambda: True)
    monkeypatch.setattr(mailer, "send_password_reset", lambda to, token: sent.update(reset=token))
    monkeypatch.setattr(mailer, "send_verification", lambda to, token: sent.update(verify=token))
    alice = await new_user(client, "tokens")
    me = f"{API}/users/me"
    assert (await client.get(me, headers=alice["auth"])).status_code == 200

    reset = f"{API}/auth/reset-password"
    new = "Another-Str0ng-Pass!"
    stored = (await db_session.get(User, alice["id"])).verification_token
    for token in (alice["auth"]["Authorization"].split()[1], sent["verify"], stored):
        assert (await client.post(reset, json={"token": token, "new_password": new})).status_code == 400
    await client.post(f"{API}/auth/forgot-password", json={"email": alice["email"]})
    good = {"token": sent["reset"], "new_password": new}
    assert (await client.post(reset, json=good)).status_code == 200
    assert (await client.post(reset, json=good)).status_code == 400  # one use only
    assert (await client.get(me, headers=alice["auth"])).status_code == 401  # and every device is signed out


async def test_account_locks_after_repeated_wrong_passwords(client, two_users):
    alice, _ = two_users
    wrong = {"email": alice["email"], "password": "nope"}
    for _i in range(5):
        assert (await client.post(f"{API}/auth/login/json", json=wrong)).status_code == 401
    right = {"email": alice["email"], "password": PASSWORD}
    assert (await client.post(f"{API}/auth/login/json", json=right)).status_code == 401


async def test_mfa_never_pretends(client):
    res = await client.post(f"{API}/auth/mfa/verify", json={"code": "123456"})
    assert res.status_code in (422, 501)


def test_weak_secret_key_is_refused_in_production():
    with pytest.raises(ValidationError):
        Settings(_env_file=None, SECRET_KEY="", ENVIRONMENT="development")
    with pytest.raises(ValidationError):
        Settings(_env_file=None, SECRET_KEY="short", ENVIRONMENT="production")


async def test_marketing_rows_cannot_point_at_another_organization(client, two_users):
    alice, mallory = two_users
    a, m = alice["auth"], mallory["auth"]

    async def add(path, auth, **data):
        return await client.post(f"{API}/{path}", headers=auth, json=data)

    mail_list = (await add("email/lists", a, name="VIP")).json()["id"]
    template = (await add("whatsapp/templates", a, name="offer", body="Hi")).json()["id"]
    contact = (await add("whatsapp/contacts", a, phone="+910000000000")).json()["id"]
    chat = (await add("whatsapp/conversations", a, contact_id=contact)).json()["id"]

    assert (await add("email/contacts", a, email="x@example.com", list_id=mail_list)).status_code == 201
    assert (await add("whatsapp/broadcasts", a, name="Sale", template_id=template)).status_code == 201

    message = {"conversation_id": chat, "body": "hello"}
    for path, data in [
        ("email/contacts", {"email": "y@example.com", "list_id": mail_list}),
        ("email/campaigns", {"name": "n", "subject": "s", "list_id": mail_list}),
        ("whatsapp/broadcasts", {"name": "n", "template_id": template}),
        ("whatsapp/conversations", {"contact_id": contact}),
        (f"whatsapp/conversations/{chat}/messages", message),
        (f"whatsapp/conversations/{chat}/notes", message),
    ]:
        assert (await add(path, m, **data)).status_code == 404, path


async def test_first_visit_rows_can_be_created_twice(client, two_users, db_session):
    from app.modules.identity.crud import upsert_preferences
    from app.modules.onboarding.crud import create_progress

    alice, _ = two_users
    first = await create_progress(db_session, alice["id"])
    assert (await create_progress(db_session, alice["id"])).id == first.id
    await upsert_preferences(db_session, alice["id"], theme="dark")
    assert (await upsert_preferences(db_session, alice["id"], language="hi")).theme == "dark"


async def test_setup_checklist_follows_real_progress(client, two_users, db_session):
    alice, _ = two_users
    url = f"{API}/onboarding/checklist"

    async def ticked():
        items = (await client.get(url, headers=alice["auth"])).json()
        assert len({i["key"] for i in items}) == len(items) == 7
        return {i["key"] for i in items if i["is_done"]}

    assert "verify_email" not in await ticked()
    user = await db_session.get(User, alice["id"])
    user.email_verified = True
    await db_session.flush()
    assert "verify_email" in await ticked()

    await client.get(f"{API}/onboarding/progress", headers=alice["auth"])
    from app.modules.onboarding.crud import advance_step, get_progress

    for step in (1, 2):
        await advance_step(db_session, alice["id"], step)
        db_session.expire_all()
    assert (await get_progress(db_session, alice["id"])).step_flags == {"welcome": True, "org_setup": True}


async def test_changed_rows_can_be_returned(client, two_users, db_session):
    alice, _ = two_users
    h = alice["auth"]
    task = (await client.post(f"{API}/dashboard/tasks", headers=h, json={"title": "Call"})).json()["id"]
    plan = await make_plan(db_session, 0)
    body = {"org_id": alice["org"], "plan_id": plan}
    sub = (await client.post(f"{API}/billing/subscriptions", headers=h, json=body)).json()["id"]
    for path in ["onboarding/checklist", "onboarding/progress"]:
        assert (await client.get(f"{API}/{path}", headers=h)).status_code == 200
    for method, path, data in [
        ("PATCH", f"dashboard/tasks/{task}", {"is_completed": True}),
        ("PATCH", "onboarding/progress", {"skipped": True}),
        ("PATCH", "onboarding/checklist", {"items": [{"key": "invite_team", "is_done": True}]}),
        ("PATCH", f"organizations/{alice['org']}", {"name": "New name"}),
        ("PATCH", "profile/me", {"name": "Alice"}),
        ("PATCH", f"billing/subscriptions/{sub}", {"auto_renew": False}),
        ("POST", f"billing/subscriptions/{sub}/cancel", None),
    ]:
        res = await client.request(method, f"{API}/{path}", headers=h, json=data)
        assert res.status_code == 200, (path, res.text)
