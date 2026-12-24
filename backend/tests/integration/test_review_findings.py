"""Holes an independent review found. Each test repeats the attack."""

import asyncio
from datetime import datetime, timedelta, timezone

import pytest
from sqlalchemy import select, update

from app.api.v1.endpoints.auth import _issue_token
from app.modules.billing import crud as billing
from app.modules.billing.models import BillingPlan, Coupon, Invoice, Subscription
from app.modules.identity.models import SocialAccount
from app.modules.organizations.models import OrganizationMember
from app.modules.users.models import User
from tests.integration.test_access_control import API, PASSWORD, give_plan, new_user
from tests.integration.test_security import FIREFOX, ME, db, join, login, web  # noqa: F401

made = 0


async def make(db, **values) -> BillingPlan:
    global made
    made += 1
    plan = BillingPlan(**{
        "name": f"Big {made}", "slug": f"big-{made}", "price_monthly": 100, "price_yearly": 1000, "max_users": 25, "max_devices_per_user": 3, **values,
    })
    db.add(plan)
    await db.commit()
    return plan


async def subscribe(api, owner, plan, **extra):
    body = {"org_id": owner["org"], "plan_id": plan.id, **extra}
    return await api.post(f"{API}/billing/subscriptions", headers=owner["auth"], json=body)


async def invoice(api, owner, **extra):
    return await api.post(f"{API}/billing/invoices/generate", headers=owner["auth"], json={"org_id": owner["org"], **extra})


async def seats(api, owner) -> int:
    return (await api.get(f"{API}/organizations/{owner['org']}/access", headers=owner["auth"])).json()["seats"]["limit"]


async def test_cancelling_an_unpaid_plan_gives_nothing(web, db):
    api, plan = web(), await make(db)
    owner = await new_user(api, "unpaid")
    sub = (await subscribe(api, owner, plan, billing_cycle="yearly")).json()
    res = await api.post(f"{API}/billing/subscriptions/{sub['id']}/cancel", headers=owner["auth"])
    assert res.json()["status"] == "expired" and await seats(api, owner) == 1


async def test_cancelled_trial_ends_with_the_trial(web, db):
    api, plan = web(), await make(db, is_trial=True, trial_days=14)
    owner = await new_user(api, "trialist")
    sub = (await subscribe(api, owner, plan)).json()
    await api.post(f"{API}/billing/subscriptions/{sub['id']}/cancel", headers=owner["auth"])
    assert await seats(api, owner) == 25
    await db.execute(update(Subscription).where(Subscription.id == sub["id"]).values(trial_end=datetime.now(timezone.utc)))
    await db.commit()
    assert await seats(api, owner) == 1


async def test_payment_buys_exactly_the_billed_period(web, db):
    api, plan = web(), await make(db)
    owner = await new_user(api, "cycle")
    sub = (await subscribe(api, owner, plan, billing_cycle="yearly")).json()
    bill = (await invoice(api, owner, billing_cycle="monthly")).json()
    assert bill["subtotal"] == 1000 and bill["subscription_id"] == sub["id"]
    change = await api.patch(f"{API}/billing/subscriptions/{sub['id']}", headers=owner["auth"], json={"billing_cycle": "monthly"})
    assert change.status_code == 409
    for _ in range(2):  # the callback and the webhook
        await billing.mark_invoice_paid(db, bill["id"], bill["total_amount"])
    await db.commit()
    paid = (await db.execute(select(Subscription.paid_until).where(Subscription.id == sub["id"]))).scalar_one()
    assert 364 <= (paid - datetime.now(timezone.utc)).days <= 365
    assert await seats(api, owner) == 25
    await api.post(f"{API}/billing/subscriptions/{sub['id']}/cancel", headers=owner["auth"])
    assert await seats(api, owner) == 25  # paid time stays


async def test_plan_changes_compare_both_prices(web, db):
    api = web()
    owner = await new_user(api, "sneaky")
    cheap = await make(db, price_monthly=0, price_yearly=0, max_users=1)
    dear, hidden = await make(db, price_monthly=0, price_yearly=9999), await make(db, price_monthly=0, price_yearly=0, is_active=False)
    sub = (await subscribe(api, owner, cheap)).json()
    url = f"{API}/billing/subscriptions/{sub['id']}"
    assert (await api.patch(url, headers=owner["auth"], json={"plan_id": dear.id})).status_code == 402
    assert (await api.patch(url, headers=owner["auth"], json={"plan_id": hidden.id})).status_code == 404
    assert (await api.patch(url, headers=owner["auth"], json={"plan_id": None})).status_code == 200
    assert (await subscribe(api, owner, hidden)).status_code == 404
    assert (await subscribe(api, owner, dear)).status_code == 400  # no monthly price


async def test_coupon_rules_hold(web, db):
    api, plan = web(), await make(db)
    db.add_all([
        Coupon(code="ONCE", discount_type="fixed", discount_value=5000, max_redemptions=1),
        Coupon(code="OTHER", discount_type="percentage", discount_value=50, applicable_plans=["another"]),
        Coupon(code="MIN", discount_type="percentage", discount_value=50, min_amount=500),
    ])
    await db.commit()
    people = [await new_user(api, n) for n in ("coupon", "coupon")]
    for person in people:
        await subscribe(api, person, plan)
        for code in ("OTHER", "MIN"):
            assert (await invoice(api, person, coupon_code=code)).status_code == 400
    answers = await asyncio.gather(*(invoice(api, p, coupon_code="ONCE") for p in people))
    assert sorted(r.status_code for r in answers) == [201, 400]
    free = next(r.json() for r in answers if r.status_code == 201)
    assert free["total_amount"] == 0 and free["status"] == "paid"


async def test_invoice_numbers_survive_a_rush(web, db):
    api, plan = web(), await make(db)
    people = [await new_user(api, "rush") for _ in range(5)]
    for person in people:
        await subscribe(api, person, plan)
    answers = await asyncio.gather(*(invoice(api, p) for p in people))
    assert [r.status_code for r in answers] == [201] * 5
    assert len({r.json()["invoice_number"] for r in answers}) == 5


async def test_new_organization_brings_no_new_trial(web, db):
    api, plan = web(), await make(db, is_trial=True, trial_days=14)
    owner = await new_user(api, "again")
    assert (await subscribe(api, owner, plan)).json()["status"] == "trialing"
    assert (await api.delete(f"{API}/organizations/{owner['org']}", headers=owner["auth"])).status_code == 204
    owner["org"] = (await api.post(f"{API}/organizations/", headers=owner["auth"], json={"name": "New"})).json()["id"]
    assert (await subscribe(api, owner, plan)).json()["status"] == "incomplete"


async def test_password_reset_removes_a_strangers_google_login(web, db):
    api = web()
    victim = await new_user(api, "victim")
    db.add(SocialAccount(user_id=victim["id"], provider="google", provider_user_id=f"evil-{victim['id']}"))
    user = await db.get(User, victim["id"])
    token = _issue_token(user, "reset", timedelta(hours=1))
    await db.commit()
    res = await api.post(f"{API}/auth/reset-password", json={"token": token, "new_password": "Another-Pass-77"})
    assert res.status_code == 200, res.text
    assert not (await db.execute(select(SocialAccount).where(SocialAccount.user_id == victim["id"]))).first()


async def test_ownership_race_leaves_one_owner(web, db):
    api = web()
    owner = await new_user(api, "crown")
    await give_plan(db, owner["org"], max_users=5)
    team = [await new_user(api, "heir") for _ in range(3)]
    for person in team:
        assert (await join(api, db, owner, person)).status_code == 200
    url = f"{API}/organizations/{owner['org']}/transfer-ownership"
    answers = await asyncio.gather(*(api.post(url, headers=owner["auth"], params={"new_owner_id": p["id"]}) for p in team))
    assert sorted(r.status_code for r in answers) == [200, 403, 403]
    owners = select(OrganizationMember.id).where(OrganizationMember.org_id == owner["org"], OrganizationMember.role == "owner")
    assert len((await db.execute(owners)).all()) == 1


async def test_borrowed_refresh_cookie_frees_no_device(web, db):
    chrome, firefox = web(), web(FIREFOX)
    user = await new_user(web(), "cookie")
    assert (await login(chrome, user["email"], sign_out_others=True)).status_code == 200
    firefox.cookies.set("refresh_token", chrome.cookies["refresh_token"])
    assert (await login(firefox, user["email"])).status_code == 409


async def test_downgrade_also_reduces_open_logins(web, db):
    owner = await new_user(web(), "many")
    await give_plan(db, owner["org"], max_devices_per_user=5)
    old, new = web(), web(FIREFOX)
    for browser in (old, new):
        assert (await login(browser, owner["email"])).status_code == 200
    await db.execute(update(Subscription).where(Subscription.org_id == owner["org"]).values(status="expired"))
    await db.commit()
    assert (await old.post(f"{API}/auth/refresh")).status_code == 401
    assert (await new.post(f"{API}/auth/refresh")).status_code == 200


async def test_workspace_limit_has_no_side_door(web, db):
    api = web()
    owner = await new_user(api, "rooms")
    url = f"{API}/organizations/{owner['org']}/workspaces"
    first = (await api.post(url, headers=owner["auth"], json={"name": "One"})).json()
    assert (await api.patch(f"{url}/{first['id']}", headers=owner["auth"], json={"status": "archived"})).status_code == 200
    assert (await api.post(url, headers=owner["auth"], json={"name": "Two"})).status_code == 201
    assert (await api.patch(f"{url}/{first['id']}", headers=owner["auth"], json={"status": "active"})).status_code == 402
    assert (await api.post(f"{API}/onboarding/wizard/workspace", headers=owner["auth"], json={"name": "Three"})).status_code == 402


async def test_setup_can_be_repeated(web, db):
    api = web()
    owner = await new_user(api, "wizard")
    for name in ("First", "Better"):
        res = await api.post(f"{API}/onboarding/wizard/workspace", headers=owner["auth"], json={"name": name})
        assert res.status_code == 200, res.text
    rooms = (await api.get(f"{API}/organizations/{owner['org']}/workspaces", headers=owner["auth"])).json()
    assert [r["name"] for r in rooms] == ["Better"]
    setup = {"name": "Co", "language": "mr", "industry": "Food", "logo_url": "javascript:alert(1)"}
    assert (await api.post(f"{API}/onboarding/wizard/org-setup", headers=owner["auth"], json=setup)).status_code == 422
    del setup["logo_url"]
    assert (await api.post(f"{API}/onboarding/wizard/org-setup", headers=owner["auth"], json=setup)).status_code == 200


async def test_parallel_requests_cannot_pass_the_organization_limit(web, db):
    api = web()
    owner = await new_user(api, "orgs")
    await give_plan(db, owner["org"], max_organizations=2)
    answers = await asyncio.gather(*(
        api.post(f"{API}/organizations/", headers=owner["auth"], json={"name": f"O{i}"}) for i in range(6)
    ))
    assert sorted(r.status_code for r in answers) == [201] + [402] * 5


async def test_sub_admin_cannot_hand_out_billing(web, db):
    api = web()
    owner, helper = await new_user(api, "boss"), await new_user(api, "helper")
    await give_plan(db, owner["org"], max_users=5)
    assert (await join(api, db, owner, helper, "sub_admin")).status_code == 200
    url = f"{API}/organizations/{owner['org']}/invitations"
    for role, code in (("finance", 403), ("admin", 403), ("member", 201)):
        res = await api.post(url, headers=helper["auth"], json={"email": f"{role}-new@example.com", "role": role})
        assert res.status_code == code, res.text


async def test_viewer_with_role_rights_cannot_touch_an_admin(web, db):
    api = web()
    owner, viewer, admin = [await new_user(api, n) for n in ("top", "viewer", "admin")]
    await give_plan(db, owner["org"], max_users=5)
    await join(api, db, owner, viewer, "viewer")
    await join(api, db, owner, admin, "admin")
    # Permissions are stored by the seed script; the custom role takes its rights from there.
    known = {p["slug"]: p["id"] for p in (await api.get(f"{API}/roles/permissions", headers=owner["auth"])).json()}
    if not known:
        pytest.skip("no permissions stored")

    async def role(slug, *rights):
        body = {"name": slug, "slug": slug, "permission_ids": [known[r] for r in rights]}
        return (await api.post(f"{API}/roles/", headers={**owner["auth"], "X-Org-Id": str(owner["org"])}, json=body)).json()["id"]

    async def assign(person, role_id):
        return (await api.post(f"{API}/roles/assign", headers=owner["auth"], json={"user_id": person["id"], "role_id": role_id})).json()["id"]

    keeper, money = await role("keeper", "roles.manage"), await role("money", "billing.manage")
    await assign(viewer, keeper)
    held = await assign(admin, keeper)
    assert (await api.delete(f"{API}/roles/assignments/{held}", headers=viewer["auth"])).status_code == 403
    assert (await api.delete(f"{API}/roles/{money}", headers=viewer["auth"])).status_code == 403


async def test_wrong_guesses_do_not_lock_the_owner_out(web, db):
    api = web()
    user = await new_user(api, "locked")
    elsewhere = {"X-Forwarded-For": "203.0.113.9"}
    wrong = {"identifier": user["email"], "password": "nope-nope"}
    replies = [(await api.post(f"{API}/auth/login/json", json=wrong)).json() for _ in range(6)]
    ghost = (await api.post(f"{API}/auth/login/json", json={**wrong, "identifier": "nobody@example.com"})).json()
    assert all(r == ghost for r in replies)
    # Tests have no proxy, so the address is changed where it is stored.
    from app.modules.identity.models import SecurityEvent
    await db.execute(update(SecurityEvent).where(SecurityEvent.user_id == user["id"]).values(ip_address=elsewhere["X-Forwarded-For"]))
    await db.commit()
    assert (await login(web(), user["email"], sign_out_others=True)).status_code == 200


async def test_odd_requests_get_an_answer(web, db):
    api = web()
    owner = await new_user(api, "odd")
    assert (await api.get("/health", headers={"X-Org-Id": "²".encode()})).status_code == 200
    assert (await api.put(f"{API}/modules/999999/settings", headers=owner["auth"], json={"settings": {}})).status_code in (404, 422)
    assert (await api.get(f"{API}/email/contacts?limit=2000000000", headers=owner["auth"])).status_code == 422
    task = (await api.post(f"{API}/dashboard/tasks", headers=owner["auth"], json={"title": "T"})).json()
    assert (await api.patch(f"{API}/dashboard/tasks/{task['id']}", headers=owner["auth"], json={"title": None})).status_code == 200
    note = {"title": "x", "message": "x", "action_url": "javascript:alert(1)"}
    assert (await api.post(f"{API}/modules/1/notifications", headers=owner["auth"], json=note)).status_code == 422
    assert (await api.get(ME, headers=owner["auth"])).status_code == 200
