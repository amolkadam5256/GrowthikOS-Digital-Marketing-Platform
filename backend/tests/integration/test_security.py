"""Attacks: what a second user, a copied login or a curious teammate may try."""

import asyncio
import json
from datetime import datetime, timedelta, timezone

import httpx
import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy import select, update

from app.core.config import get_settings
from app.core.security import create_access_token
from app.database import get_db
from app.integrations import social_login
from app.integrations.social_login import SocialProfile
from app.main import app
from app.middleware.protection import limiter
from app.modules.billing.models import BillingPlan, Subscription
from app.modules.identity.models import Invitation, RefreshTokenRecord, SecurityEvent, UserSession
from app.modules.organizations.models import Organization
from app.modules.users.models import User
from tests.conftest import TestingSessionLocal
from tests.integration.test_access_control import API, PASSWORD, give_plan, new_user

CHROME = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0 Safari/537.36"
FIREFOX = "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0"
ME = f"{API}/users/me"


@pytest.fixture
async def web():
    """Browsers against the real transaction rules: one session per request, rolled back on errors."""
    async def get_real_db():
        async with TestingSessionLocal() as session:
            try:
                yield session
                await session.commit()
            except Exception:
                await session.rollback()
                raise

    app.dependency_overrides[get_db] = get_real_db
    opened = []

    def browser(agent: str = CHROME) -> AsyncClient:
        # https, because the cookies of a real server are Secure.
        opened.append(AsyncClient(transport=ASGITransport(app=app), base_url="https://testserver", headers={"User-Agent": agent}))
        return opened[-1]

    yield browser
    for one in opened:
        await one.aclose()
    app.dependency_overrides.clear()


@pytest.fixture
async def db():
    async with TestingSessionLocal() as session:
        yield session


def login(browser, email, **extra):
    return browser.post(f"{API}/auth/login/json", json={"identifier": email, "password": PASSWORD, **extra})


async def join(browser, db, owner, person, role="member"):
    """Invite a person and let them accept."""
    url = f"{API}/organizations/{owner['org']}/invitations"
    res = await browser.post(url, headers=owner["auth"], json={"email": person["email"], "role": role})
    assert res.status_code == 201, res.text
    token = (await db.execute(
        select(Invitation.token).where(Invitation.email == person["email"], Invitation.status == "pending")
    )).scalar_one()
    return await browser.post(f"{API}/organizations/invitations/accept", headers=person["auth"], json={"token": token})


# ── Package limits ──────────────────────────────────────────────────────────
async def test_one_user_plan_refuses_a_second_person(web, db):
    api = web()
    owner = await new_user(api, "solo")
    url = f"{API}/organizations/{owner['org']}/invitations"
    res = await api.post(url, headers=owner["auth"], json={"email": "second@example.com"})
    assert res.status_code == 402 and "1 person" in res.json()["detail"]
    seats = (await api.get(f"{API}/organizations/{owner['org']}/access", headers=owner["auth"])).json()["seats"]
    assert (seats["used"], seats["limit"]) == (1, 1)


async def test_last_seat_goes_to_one_person_only(web, db):
    api = web()
    owner, a, b = [await new_user(api, n) for n in ("race", "racer", "racer")]
    await give_plan(db, owner["org"], max_users=3)
    invite = f"{API}/organizations/{owner['org']}/invitations"
    for person in (a, b):
        assert (await api.post(invite, headers=owner["auth"], json={"email": person["email"]})).status_code == 201
    assert (await api.post(invite, headers=owner["auth"], json={"email": "third@example.com"})).status_code == 402
    # The plan shrinks to two people while both invitations are open, then both accept at once.
    await db.execute(update(BillingPlan).where(BillingPlan.id == select(Subscription.plan_id).where(
        Subscription.org_id == owner["org"]).scalar_subquery()).values(max_users=2))
    await db.commit()
    tokens = [(await db.execute(select(Invitation.token).where(Invitation.email == p["email"]))).scalar_one() for p in (a, b)]
    answers = await asyncio.gather(*(
        api.post(f"{API}/organizations/invitations/accept", headers=p["auth"], json={"token": t})
        for p, t in zip((a, b), tokens, strict=True)
    ))
    assert sorted(r.status_code for r in answers) == [200, 402]


async def test_downgrade_locks_out_the_newest_people(web, db):
    api = web()
    owner, bob = await new_user(api, "shrink"), await new_user(api, "bob")
    await give_plan(db, owner["org"], max_users=2)
    assert (await join(api, db, owner, bob)).status_code == 200
    base = f"{API}/organizations/{owner['org']}"
    assert (await api.get(base, headers=bob["auth"])).status_code == 200
    await db.execute(update(Subscription).where(Subscription.org_id == owner["org"]).values(status="expired"))
    await db.commit()
    assert (await api.get(base, headers=bob["auth"])).status_code == 402
    assert (await api.get(base, headers=owner["auth"])).status_code == 200


async def test_one_device_plan_refuses_a_second_login(web, db):
    first, second = web(), web(FIREFOX)
    email = f"device{datetime.now().timestamp()}@example.com"
    await first.post(f"{API}/auth/signup", json={"email": email, "password": PASSWORD, "name": "D"})
    assert (await login(first, email)).status_code == 200
    refused = await login(second, email)
    assert refused.status_code == 409 and refused.json()["detail"]["code"] == "device_limit"
    assert (await second.get(ME)).status_code == 401
    assert (await login(first, email)).status_code == 200  # same browser again is not a second device
    assert (await login(second, email, sign_out_others=True)).status_code == 200
    assert (await second.get(ME)).status_code == 200
    assert (await first.get(ME)).status_code == 401


async def test_simultaneous_logins_cannot_pass_the_device_limit(web, db):
    email = "rush@example.com"
    await web().post(f"{API}/auth/signup", json={"email": email, "password": PASSWORD, "name": "R"})
    answers = await asyncio.gather(*(login(web(), email) for _ in range(4)))
    assert sorted(r.status_code for r in answers) == [200, 409, 409, 409]


async def test_workspaces_and_organizations_are_limited(web, db):
    api = web()
    owner = await new_user(api, "limits")
    url = f"{API}/organizations/{owner['org']}/workspaces"
    codes = [(await api.post(url, headers=owner["auth"], json={"name": f"W{i}", "slug": f"w{i}"})).status_code for i in range(3)]
    assert codes[-1] == 402
    org = {"name": "Second", "slug": "second"}
    assert (await api.post(f"{API}/organizations/", headers=owner["auth"], json=org)).status_code == 402


async def test_trial_is_given_once(web, db):
    api = web()
    owner = await new_user(api, "trial")
    plan = BillingPlan(name="T", slug="trial-once", price_monthly=99, price_yearly=990, is_trial=True, trial_days=14)
    db.add(plan)
    await db.commit()
    body = {"org_id": owner["org"], "plan_id": plan.id}
    first = await api.post(f"{API}/billing/subscriptions", headers=owner["auth"], json=body)
    assert first.json()["status"] == "trialing", first.text
    await db.execute(update(Subscription).where(Subscription.id == first.json()["id"]).values(status="expired"))
    await db.commit()
    again = await api.post(f"{API}/billing/subscriptions", headers=owner["auth"], json=body)
    assert again.json()["status"] != "trialing", again.text


# ── Sessions ────────────────────────────────────────────────────────────────
async def test_copied_cookies_do_not_work_in_another_browser(web, db):
    mine, thief = web(), web(FIREFOX)
    user = await new_user(web(), "copied")
    assert (await login(mine, user["email"], sign_out_others=True)).status_code == 200
    thief.cookies = httpx.Cookies(mine.cookies)
    assert (await thief.get(ME)).status_code == 401
    assert (await mine.get(ME)).status_code == 401  # closed for everyone, and the owner is told
    event = await db.execute(select(SecurityEvent).where(SecurityEvent.user_id == user["id"], SecurityEvent.event_type == "copied_login"))
    assert event.scalars().first() is not None


async def test_link_in_another_profile_needs_a_login(web, db):
    assert (await web().get(ME)).status_code == 401


async def test_web_logins_never_show_tokens_to_the_page(web, db):
    api = web()
    user = await new_user(web(), "tokens")
    res = await login(api, user["email"], sign_out_others=True)
    assert res.json()["access_token"] is None and res.json()["refresh_token"] is None
    assert all("HttpOnly" in c and "SameSite=lax" in c for c in res.headers.get_list("set-cookie"))
    assert "token" not in (await api.post(f"{API}/auth/refresh")).text


async def test_logout_ends_the_access_token_at_once(web, db):
    api = web()
    user = await new_user(web(), "leaver")
    await login(api, user["email"], sign_out_others=True)
    stolen = {"Authorization": f"Bearer {api.cookies['access_token']}"}
    copy = web()
    assert (await copy.get(ME, headers=stolen)).status_code == 200
    assert (await api.post(f"{API}/auth/logout")).status_code == 204
    assert (await copy.get(ME, headers=stolen)).status_code == 401


async def test_old_refresh_token_closes_the_login(web, db):
    api = web()
    user = await new_user(web(), "reuse")
    await login(api, user["email"], sign_out_others=True)
    old = httpx.Cookies(api.cookies)
    assert (await api.post(f"{API}/auth/refresh")).status_code == 200
    tab = web()
    tab.cookies = httpx.Cookies(old)
    assert (await tab.post(f"{API}/auth/refresh")).status_code == 200  # a second tab, seconds later
    await db.execute(update(RefreshTokenRecord).where(RefreshTokenRecord.user_id == user["id"], RefreshTokenRecord.is_revoked).values(
        revoked_at=datetime.now(timezone.utc) - timedelta(minutes=5)))
    await db.commit()
    thief = web()
    thief.cookies = httpx.Cookies(old)
    assert (await thief.post(f"{API}/auth/refresh")).status_code == 401
    assert (await api.get(ME)).status_code == 401


async def test_password_change_signs_out_the_other_devices(web, db):
    here, there = web(), web(FIREFOX)
    user = await new_user(web(), "changer")
    await give_plan(db, user["org"], max_devices_per_user=3)
    for one in (here, there):
        assert (await login(one, user["email"])).status_code == 200
    listed = (await here.get(f"{API}/security/sessions")).json()
    assert [s["is_current"] for s in listed].count(True) == 1 and len(listed) == 3
    res = await here.post(f"{API}/auth/change-password", json={"current_password": PASSWORD, "new_password": "Br4nd-New-Pass!"})
    assert res.status_code == 200, res.text
    assert (await here.get(ME)).status_code == 200
    assert (await there.get(ME)).status_code == 401


async def test_nobody_can_end_a_strangers_session(web, db):
    api = web()
    a, b = await new_user(api, "a"), await new_user(api, "b")
    sid = (await db.execute(select(UserSession.id).where(UserSession.user_id == a["id"], UserSession.is_active))).scalar_one()
    assert (await api.delete(f"{API}/security/sessions/{sid}", headers=b["auth"])).status_code == 404
    assert (await api.get(ME, headers=a["auth"])).status_code == 200


async def test_made_up_and_wrong_tokens(web, db):
    api = web()
    a, b = await new_user(api, "a"), await new_user(api, "b")
    sid = (await db.execute(select(UserSession.id).where(UserSession.user_id == a["id"], UserSession.is_active))).scalar_one()
    for token in ("x", "", create_access_token(b["id"], sid), create_access_token(a["id"], 10**9),
                  "eyJhbGciOiJub25lIn0.eyJzdWIiOiIxIiwic2lkIjoxLCJ0eXBlIjoiYWNjZXNzIn0."):
        assert (await api.get(ME, headers={"Authorization": f"Bearer {token}"})).status_code == 401


async def test_suspended_people_and_organizations_are_out(web, db):
    api = web()
    user = await new_user(api, "sus")
    base = f"{API}/organizations/{user['org']}"
    await db.execute(update(Organization).where(Organization.id == user["org"]).values(status="suspended"))
    await db.commit()
    assert (await api.get(base, headers=user["auth"])).status_code == 404
    await db.execute(update(User).where(User.id == user["id"]).values(status="suspended"))
    await db.commit()
    assert (await api.get(ME, headers=user["auth"])).status_code == 403
    assert (await login(web(), user["email"])).status_code == 403


# ── Login names ─────────────────────────────────────────────────────────────
async def test_email_or_mobile_number_is_enough(web, db):
    api = web()
    body = {"password": PASSWORD, "name": "Phone Only"}
    assert (await api.post(f"{API}/auth/signup", json=body)).status_code == 422
    assert (await api.post(f"{API}/auth/signup", json={**body, "phone": "98123 45678"})).status_code == 201
    assert (await api.post(f"{API}/auth/signup", json={**body, "phone": "+91-9812345678"})).status_code == 400
    assert (await login(api, "098123 45678")).status_code == 200
    assert (await api.get(f"{API}/profile/me")).json()["phone"] == "+919812345678"
    # The last way to sign in cannot be removed.
    assert (await api.patch(f"{API}/profile/me", json={"phone": None})).status_code == 400


async def test_email_case_makes_no_second_account(web, db):
    api = web()
    body = {"password": PASSWORD, "name": "Case"}
    assert (await api.post(f"{API}/auth/signup", json={**body, "email": "Case@Example.com"})).status_code == 201
    assert (await api.post(f"{API}/auth/signup", json={**body, "email": "case@example.com"})).status_code == 400
    assert (await login(api, "CASE@example.com")).status_code == 200


async def test_easy_and_endless_passwords_are_refused(web, db):
    for password in ("password123", "aaaaaaaaaa", "x1Y!" * 200):
        res = await web().post(f"{API}/auth/signup", json={"email": "weak@example.com", "password": password, "name": "W"})
        assert res.status_code == 422


# ── Roles ───────────────────────────────────────────────────────────────────
@pytest.fixture
async def team(web, db):
    api = web()
    people = {role: await new_user(api, role) for role in ("owner", "admin", "sub_admin", "member", "finance", "viewer")}
    await give_plan(db, people["owner"]["org"], max_users=20, max_workspaces=5)
    for role, person in people.items():
        if role != "owner":
            assert (await join(api, db, people["owner"], person, role)).status_code == 200
        # Everyone works in the owner's organization, not in their own.
        person["auth"]["X-Org-Id"] = str(people["owner"]["org"])
    return api, people, people["owner"]["org"]


async def test_nobody_can_raise_their_own_rank(team):
    api, p, org = team
    base = f"{API}/organizations/{org}"

    async def change(actor, target, role):
        return (await api.patch(f"{base}/members/{p[target]['id']}", headers=p[actor]["auth"], json={"role": role})).status_code

    assert await change("sub_admin", "sub_admin", "admin") == 403
    assert await change("sub_admin", "admin", "viewer") == 403
    assert await change("sub_admin", "member", "admin") == 403
    assert await change("sub_admin", "member", "sub_admin") == 403
    assert await change("member", "viewer", "member") == 403
    assert await change("admin", "owner", "viewer") == 400
    assert await change("admin", "member", "owner") == 422
    assert await change("sub_admin", "member", "viewer") == 200
    assert await change("owner", "member", "member") == 200
    invite = {"email": "friend@example.com", "role": "admin"}
    assert (await api.post(f"{base}/invitations", headers=p["sub_admin"]["auth"], json=invite)).status_code == 403
    assert (await api.delete(f"{base}/members/{p['admin']['id']}", headers=p["sub_admin"]["auth"])).status_code == 403
    assert (await api.delete(base, headers=p["admin"]["auth"])).status_code == 403


async def test_each_role_reaches_only_its_part(team):
    api, p, org = team
    task = {"name": "VIP"}
    expected = {  # invoices, organization name, add an email list, read email lists
        "owner": (200, 200, 201, 200), "admin": (200, 200, 201, 200), "sub_admin": (200, 403, 201, 200),
        "member": (403, 403, 201, 200), "finance": (200, 403, 403, 403), "viewer": (403, 403, 403, 200),
    }
    for role, codes in expected.items():
        h = p[role]["auth"]
        got = (
            (await api.get(f"{API}/billing/invoices", headers=h)).status_code,
            (await api.patch(f"{API}/organizations/{org}", headers=h, json={"name": "Team"})).status_code,
            (await api.post(f"{API}/email/lists", headers=h, json=task)).status_code,
            (await api.get(f"{API}/email/lists", headers=h)).status_code,
        )
        assert got == codes, role


async def test_teammates_share_the_same_data(team):
    api, p, org = team
    await api.post(f"{API}/email/lists", headers=p["member"]["auth"], json={"name": "Shared list"})
    names = [x["name"] for x in (await api.get(f"{API}/email/lists", headers=p["viewer"]["auth"])).json()]
    assert "Shared list" in names


async def test_foreign_organization_header_is_refused(web, db):
    api = web()
    alice, mallory = await new_user(api, "alice"), await new_user(api, "mallory")
    for path in ("email/lists", "whatsapp/contacts", "dashboard/tasks", "billing/invoices", "roles/", "profile/me/completion"):
        res = await api.get(f"{API}/{path}", headers={**mallory["auth"], "X-Org-Id": str(alice["org"])})
        assert res.status_code == 404, path


async def test_custom_roles_cannot_grant_more_than_you_have(team):
    api, p, org = team
    ids = {x["slug"]: x["id"] for x in (await api.get(f"{API}/roles/permissions", headers=p["owner"]["auth"])).json()}
    bad = {"name": "Boss", "slug": "boss", "permission_ids": [ids["billing.manage"]]}
    assert (await api.post(f"{API}/roles/", headers=p["sub_admin"]["auth"], json=bad)).status_code == 403
    assert (await api.post(f"{API}/roles/", headers=p["owner"]["auth"], json={**bad, "permission_ids": [10**6]})).status_code == 400
    made = await api.post(f"{API}/roles/", headers=p["owner"]["auth"], json={**bad, "permission_ids": [ids["billing.read"]]})
    assert made.status_code == 201, made.text
    assert [x["slug"] for x in made.json()["permissions"]] == ["billing.read"]
    give = {"user_id": p["viewer"]["id"], "role_id": made.json()["id"], "org_id": org}
    assert (await api.post(f"{API}/roles/assign", headers=p["viewer"]["auth"], json=give)).status_code == 403
    assert (await api.get(f"{API}/billing/invoices", headers=p["viewer"]["auth"])).status_code == 403
    res = await api.post(f"{API}/roles/assign", headers=p["owner"]["auth"], json=give)
    assert res.status_code in (200, 201), res.text
    assert (await api.get(f"{API}/billing/invoices", headers=p["viewer"]["auth"])).status_code == 200
    # Leaving the organization takes the extra role along.
    base = f"{API}/organizations/{org}"
    assert (await api.delete(f"{base}/members/{p['viewer']['id']}", headers=p["owner"]["auth"])).status_code == 204
    assert (await api.get(f"{API}/billing/invoices", headers=p["viewer"]["auth"])).status_code == 404


async def test_activity_log_needs_the_right(team):
    api, p, org = team
    url = f"{API}/security/audit-logs?org_id={org}"
    assert (await api.get(url, headers=p["member"]["auth"])).status_code == 403
    assert (await api.get(url, headers=p["owner"]["auth"])).status_code == 200


# ── Growthik staff ──────────────────────────────────────────────────────────
async def test_sub_admin_stays_inside_the_given_area(web, db):
    api = web()
    boss, helper, other, customer = [await new_user(api, n) for n in ("boss", "helper", "other", "customer")]
    await db.execute(update(User).where(User.id == boss["id"]).values(is_superuser=True))
    await db.execute(update(User).where(User.id.in_([helper["id"], other["id"]])).values(email_verified=True))
    await db.commit()
    staff = f"{API}/admin/staff"

    async def hire(actor, person, *permissions):
        return (await api.put(staff, headers=actor["auth"], json={"email": person["email"], "permissions": permissions})).status_code

    assert await hire(customer, customer, "users.manage") == 403
    assert (await api.get(f"{API}/admin/users", headers=helper["auth"])).status_code == 403
    assert await hire(boss, helper, "users.read", "users.manage") == 200
    assert await hire(boss, other, "billing.read") == 200
    assert await hire(boss, customer, "users.read") == 400  # address not confirmed
    assert await hire(boss, helper, "everything") == 422
    assert await hire(helper, helper, "audit.read") == 403  # cannot widen their own rights

    h = helper["auth"]
    assert (await api.get(f"{API}/admin/users?q=customer", headers=h)).json()["total"] >= 1
    for path in ("overview", "organizations", "audit-logs", "staff"):
        assert (await api.get(f"{API}/admin/{path}", headers=h)).status_code == 403, path

    async def suspend(person):
        return (await api.patch(f"{API}/admin/users/{person['id']}/status", headers=h, json={"status": "suspended"})).status_code

    assert [await suspend(x) for x in (boss, other, helper, customer)] == [403, 403, 403, 200]
    assert (await api.get(ME, headers=customer["auth"])).status_code == 401
    assert (await api.delete(f"{staff}/{helper['id']}", headers=boss["auth"])).status_code == 204
    assert (await api.get(f"{API}/admin/users", headers=h)).status_code == 403
    for path in ("overview", "organizations", "audit-logs", "staff", "me"):
        assert (await api.get(f"{API}/admin/{path}", headers=boss["auth"])).status_code == 200, path


# ── Social login ────────────────────────────────────────────────────────────
@pytest.fixture
def google(monkeypatch):
    for key in ("GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "FACEBOOK_CLIENT_ID", "FACEBOOK_CLIENT_SECRET"):
        monkeypatch.setattr(get_settings(), key, "test-only")
    monkeypatch.setattr(get_settings(), "FRONTEND_URL", "https://testserver")
    who = {}

    async def fetch(provider, code, verifier):
        assert len(verifier) > 40
        return SocialProfile(provider, who["id"], who.get("name", "G"), who.get("email"), who.get("verified", False))

    monkeypatch.setattr(social_login, "fetch_profile", fetch)
    return who


async def social(browser, provider="google", state=None):
    res = await browser.get(f"{API}/auth/social/{provider}/start")
    assert res.status_code == 303
    real = httpx.URL(res.headers["location"]).params["state"]
    return await browser.get(f"{API}/auth/social/{provider}/callback", params={"code": "c", "state": state or real})


async def test_social_signup_and_login(web, db, google):
    google.update(id="g-1", email="New.Person@example.com", verified=True, name="New")
    first = web()
    assert (await social(first)).headers["location"] == "https://testserver/dashboard"
    assert (await first.get(ME)).json()["email"] == "new.person@example.com"
    second = web(FIREFOX)
    answer = await social(second)
    assert "/login#social=device_limit" in answer.headers["location"]
    assert (await second.get(ME)).status_code == 401
    assert (await second.post(f"{API}/auth/social/continue", json={"sign_out_others": True})).status_code == 200
    assert (await second.get(ME)).status_code == 200 and (await first.get(ME)).status_code == 401
    # The only way in cannot be removed.
    assert (await second.delete(f"{API}/auth/social/google")).status_code == 400


async def test_social_login_cannot_take_over_an_account(web, db, google):
    victim = await new_user(web(), "victim")
    google.update(id="evil", email=victim["email"], verified=False)
    for provider in ("google", "facebook"):
        thief = web()
        assert "/login#social=exists" in (await social(thief, provider)).headers["location"]
        assert (await thief.get(ME)).status_code == 401
    # Google vouches for the address, but the account holder never confirmed it: still no.
    google["verified"] = True
    thief = web()
    await social(thief)
    assert (await thief.get(ME)).status_code == 401
    assert (await web().post(f"{API}/auth/social/link", json={"provider": "google", "provider_user_id": "x"})).status_code in (404, 405)


async def test_social_login_state_belongs_to_one_browser(web, db, google):
    google.update(id="g-2", email="state@example.com", verified=True)
    assert "social=old" in (await social(web(), state="made-up")).headers["location"]
    start = await web().get(f"{API}/auth/social/google/start")
    state = httpx.URL(start.headers["location"]).params["state"]
    other = web()
    res = await other.get(f"{API}/auth/social/google/callback", params={"code": "c", "state": state})
    assert "/login#social=old" in res.headers["location"] and "access_token" not in other.cookies


async def test_linking_needs_the_same_signed_in_browser(web, db, google):
    api = web()
    user = await new_user(web(), "linker")
    await login(api, user["email"], sign_out_others=True)
    google.update(id="g-3", email="other@gmail.example", verified=True)
    url = (await api.post(f"{API}/auth/social/google/link")).json()["url"]
    state = httpx.URL(url).params["state"]
    res = await api.get(f"{API}/auth/social/google/callback", params={"code": "c", "state": state})
    assert "/settings/profile" in res.headers["location"]
    assert [a["provider"] for a in (await api.get(f"{API}/auth/social/accounts")).json()] == ["google"]
    fresh = web()
    await social(fresh)
    assert (await fresh.get(ME)).status_code == 401  # one-device plan: asks first
    assert (await api.delete(f"{API}/auth/social/google")).status_code == 200


async def test_provider_answers_are_read_safely(monkeypatch):
    for key in ("GITHUB_CLIENT_ID", "GITHUB_CLIENT_SECRET", "MICROSOFT_CLIENT_ID", "MICROSOFT_CLIENT_SECRET"):
        monkeypatch.setattr(get_settings(), key, "test-only")

    def github(request):
        if "access_token" in request.url.path:
            return httpx.Response(200, json={"access_token": "t"})
        if request.url.path.endswith("/emails"):
            return httpx.Response(200, json=[{"email": "a@x.com", "primary": False, "verified": True}, {"email": "b@x.com", "primary": True, "verified": False}])
        return httpx.Response(200, json={"id": 5, "login": "octo", "email": "ceo@bank.com"})

    profile = await social_login.fetch_profile("github", "c", "v", httpx.MockTransport(github))
    assert (profile.id, profile.email, profile.email_verified) == ("5", None, False)

    def broken(request):
        return httpx.Response(200, json=[])

    with pytest.raises(social_login.SocialError):
        await social_login.fetch_profile("microsoft", "c", "v", httpx.MockTransport(broken))


# ── Profile and credits ─────────────────────────────────────────────────────
PNG = b"\x89PNG\r\n\x1a\n" + b"0" * 100


async def test_profile_reward_is_paid_once(web, db):
    api = web()
    user = await new_user(api, "reward")
    h = user["auth"]
    done = f"{API}/profile/me/completion"
    assert (await api.post(f"{done}/claim", headers=h)).status_code == 400
    phone = "+91 98989 12345"
    assert (await api.patch(f"{API}/profile/me", headers=h, json={"phone": phone, "job_title": "CEO"})).status_code == 200
    for body, code in ((b"<svg onload=alert(1)>", 415), (PNG + b"0" * 400_000, 413), (PNG, 200)):
        assert (await api.put(f"{API}/profile/me/avatar", headers=h, content=body)).status_code == code
    photo = (await api.get(f"{API}/profile/me", headers=h)).json()["avatar_url"]
    assert (await api.get(photo)).headers["content-type"] == "image/png"
    company = {
        "industry": "Retail", "website": "example.com", "team_size": "2-10", "account_handlers": 2,
        "marketing_budget": "Under ₹25,000",
    }
    org = f"{API}/organizations/{user['org']}"
    assert (await api.patch(org, headers=h, json={"website": "javascript:alert(1)"})).status_code == 422
    assert (await api.patch(org, headers=h, json=company)).status_code == 200
    state = (await api.get(done, headers=h)).json()
    assert state["percent"] == 100 and not state["can_claim"] and "Confirm your email" in state["note"]
    await db.execute(update(User).where(User.id == user["id"]).values(email_verified=True))
    await db.commit()
    answers = await asyncio.gather(*(api.post(f"{done}/claim", headers=h) for _ in range(5)))
    assert sorted(r.status_code for r in answers)[0] == 200 and [r.status_code for r in answers].count(200) == 1
    assert (await api.get(done, headers=h)).json()["credits"] == 100


async def test_fields_that_are_not_yours_to_set(web, db):
    api = web()
    user = await new_user(api, "mass")
    body = {"name": "M", "is_superuser": True, "email_verified": True, "status": "active", "email": "new@example.com"}
    assert (await api.patch(f"{API}/profile/me", headers=user["auth"], json=body)).status_code == 400
    body.pop("email")
    assert (await api.patch(f"{API}/profile/me", headers=user["auth"], json=body)).status_code == 200
    row = (await db.execute(select(User).where(User.id == user["id"]))).scalar_one()
    assert not row.is_superuser and not row.email_verified
    await api.patch(f"{API}/organizations/{user['org']}", headers=user["auth"], json={"max_members": 999, "status": "x"})
    org = await db.get(Organization, user["org"])
    assert org.max_members != 999 and org.status == "active"


# ── Requests ────────────────────────────────────────────────────────────────
async def test_other_websites_cannot_act_for_a_signed_in_person(web, db):
    api = web()
    user = await new_user(web(), "csrf")
    await login(api, user["email"], sign_out_others=True)
    for origin in ("https://evil.example", "null"):
        assert (await api.post(f"{API}/auth/logout", headers={"Origin": origin})).status_code == 403
    ours = get_settings().ALLOWED_ORIGINS[0]
    assert (await api.post(f"{API}/auth/refresh", headers={"Origin": ours})).status_code == 200
    answer = await api.options(ME, headers={"Origin": "https://evil.example", "Access-Control-Request-Method": "GET"})
    assert "access-control-allow-origin" not in answer.headers


async def test_guessing_is_slowed_down_even_with_fake_addresses(web, db, monkeypatch):
    monkeypatch.setattr(get_settings(), "RATE_LIMIT_ENABLED", True)
    limiter.hits.clear()
    codes = []
    for i in range(22):
        res = await web().post(
            f"{API}/auth/login/json", json={"identifier": f"nobody{i}@example.com", "password": "x"},
            headers={"X-Forwarded-For": f"10.0.0.{i}" + "9" * 200},
        )
        codes.append(res.status_code)
    limiter.hits.clear()
    assert codes[:20] == [401] * 20 and codes[20:] == [429, 429]


async def test_wrong_passwords_at_the_same_moment_all_count(web, db):
    user = await new_user(web(), "guess")
    wrong = {"identifier": user["email"], "password": "nope"}
    await asyncio.gather(*(web().post(f"{API}/auth/login/json", json=wrong) for _ in range(6)))
    refused = await login(web(), user["email"])
    assert refused.status_code == 401  # even the right password, from this address


async def test_huge_requests_are_refused(web, db):
    async def pieces():
        for _ in range(30):
            yield b"x" * 100_000

    api = web()
    assert (await api.post(f"{API}/auth/signup", content=b"x" * 2_000_000)).status_code == 413
    assert (await api.post(f"{API}/auth/signup", content=pieces())).status_code in (400, 413)


async def test_safe_headers_and_odd_input(web, db):
    api = web()
    res = await api.get("/health")
    assert res.headers["x-content-type-options"] == "nosniff" and res.headers["x-frame-options"] == "DENY"
    user = await new_user(api, "odd")
    for text in ("' OR 1=1 --", "%", "\\", "\x00", "९८१२३४५६७८", "a" * 255):
        assert (await login(api, text)).status_code in (401, 422), repr(text)
    long = {**user["auth"], "X-Org-Id": "9" * 50}
    assert (await api.get(f"{API}/email/lists", headers=long)).status_code == 200  # nonsense is ignored
    res = await api.post(f"{API}/auth/signup", content=json.dumps({"email": "z@example.com", "password": "Aa1!" + "\x00" * 8, "name": "\x00"}))
    assert res.status_code in (400, 422)
