"""Second step, places, new devices and the team's logins: how they work, and how somebody may try to get around them."""

import asyncio
import time

import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy import select, text

from app.core import mailer, places
from app.core.places import Place, nearest_town
from app.main import app
from app.modules.identity import login_watch, two_step
from app.modules.identity.models import KnownDevice, SecurityEvent, UserSession
from app.modules.users.models import User
from tests.integration.test_access_control import API, PASSWORD, give_plan, new_user
from tests.integration.test_security import CHROME, FIREFOX, db, join, login, web  # noqa: F401

SEC = f"{API}/security"
MFA = f"{API}/auth/mfa"
PUNE = {"latitude": 18.53, "longitude": 73.85, "accuracy": 40}


def code(secret: str, shift: int = 0) -> str:
    return two_step.code_at(secret, int(time.time()) // 30 + shift)


async def turn_on(api, who) -> tuple[str, list[str]]:
    res = await api.post(f"{MFA}/setup", headers=who["auth"], json={"password": PASSWORD})
    assert res.status_code == 200, res.text
    secret = res.json()["secret"]
    # The code of the step before, so the current one is still free for the test.
    res = await api.post(f"{MFA}/confirm", headers=who["auth"], json={"code": code(secret, -1)})
    assert res.status_code == 200, res.text
    return secret, res.json()["codes"]


@pytest.fixture
def outbox(monkeypatch):
    """Emails that would be sent."""
    sent = []
    monkeypatch.setattr(mailer, "email_is_configured", lambda: True)
    monkeypatch.setattr(mailer, "deliver", sent.append)
    return sent


def link_token(message) -> str:
    return message.get_body(("plain",)).get_content().split("#token=")[1].split()[0]


# ── Second step ─────────────────────────────────────────────────────────────
def test_codes_match_the_standard():
    secret = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"  # RFC 6238, appendix B
    for moment, expected in ((59, "287082"), (1111111109, "081804"), (1234567890, "005924"), (20000000000, "353130")):
        assert two_step.code_at(secret, moment // 30) == expected


async def test_password_alone_is_not_enough(web, db):
    api = web()
    ana = await new_user(api, "ana")
    await give_plan(db, ana["org"], max_devices_per_user=5)
    secret, _ = await turn_on(api, ana)
    stored = await db.get(User, ana["id"], populate_existing=True)
    assert stored.mfa_enabled and secret not in stored.mfa_secret  # never readable in the database

    browser = web(FIREFOX)
    res = await login(browser, ana["email"])
    assert res.status_code == 401 and res.json()["detail"]["code"] == "mfa_required"
    assert "access_token" not in res.cookies
    wrong_password = await browser.post(f"{API}/auth/login/json", json={"identifier": ana["email"], "password": "x", "code": code(secret)})
    assert isinstance(wrong_password.json()["detail"], str)  # says nothing about the second step
    assert (await login(browser, ana["email"], code="000000")).json()["detail"]["code"] == "mfa_wrong"
    good = code(secret)
    assert (await login(browser, ana["email"], code=f"{good[:3]} {good[3:]}")).status_code == 200
    assert (await login(web(), ana["email"], code=good)).status_code == 400  # each code works once
    form = await web().post(f"{API}/auth/login", data={"username": ana["email"], "password": PASSWORD})
    assert form.status_code == 401  # the other door is closed too


async def test_one_code_cannot_open_two_logins_at_once(web, db):
    api = web()
    ana = await new_user(api, "twins")
    await give_plan(db, ana["org"], max_devices_per_user=9)
    secret, _ = await turn_on(api, ana)
    now = code(secret)
    results = await asyncio.gather(*(login(web(FIREFOX), ana["email"], code=now) for _ in range(4)))
    assert sorted(r.status_code for r in results) == [200, 400, 400, 400]


async def test_guessing_codes_stops_even_with_a_right_one(web, db):
    api = web()
    ana = await new_user(api, "guess")
    await give_plan(db, ana["org"], max_devices_per_user=5)
    secret, _ = await turn_on(api, ana)
    for _ in range(5):
        assert (await login(web(), ana["email"], code="123456")).status_code == 400
    res = await login(web(), ana["email"], code=code(secret))
    assert res.status_code == 400 and "15 minutes" in res.json()["detail"]["message"]


async def test_full_plan_does_not_burn_the_code(web):
    api = web()
    ana = await new_user(api, "full")
    secret, _ = await turn_on(api, ana)
    now, browser = code(secret), web(FIREFOX)
    assert (await login(browser, ana["email"], code=now)).status_code == 409
    assert (await login(browser, ana["email"], code=now, sign_out_others=True)).status_code == 200


async def test_recovery_codes_work_once_and_turning_off_needs_a_code(web, db):
    api = web()
    ana = await new_user(api, "recover")
    await give_plan(db, ana["org"], max_devices_per_user=9)
    _, codes = await turn_on(api, ana)
    assert len(set(codes)) == 10
    assert (await login(web(), ana["email"], code=codes[0].upper())).status_code == 200
    assert (await login(web(), ana["email"], code=codes[0])).status_code == 400
    other = await new_user(api, "thief")
    await turn_on(api, other)
    assert (await api.post(f"{MFA}/disable", headers=other["auth"], json={"code": codes[1]})).status_code == 400

    fresh = await api.post(f"{MFA}/recovery-codes", headers=ana["auth"], json={"code": codes[1]})
    assert fresh.status_code == 200
    assert (await api.post(f"{MFA}/disable", headers=ana["auth"], json={"code": codes[2]})).status_code == 400  # replaced
    assert (await api.post(f"{MFA}/disable", headers=ana["auth"], json={"code": fresh.json()["codes"][0]})).status_code == 200
    assert (await login(web(), ana["email"])).status_code == 200


async def test_setup_needs_the_password_and_cannot_replace_a_working_one(web):
    api = web()
    ana = await new_user(api, "setup")
    assert (await api.post(f"{MFA}/setup", headers=ana["auth"], json={"password": "wrong"})).status_code == 400
    assert (await api.post(f"{MFA}/confirm", headers=ana["auth"], json={"code": "123456"})).status_code == 400
    await turn_on(api, ana)
    assert (await api.post(f"{MFA}/setup", headers=ana["auth"], json={"password": PASSWORD})).status_code == 400


# ── Place ───────────────────────────────────────────────────────────────────
def test_nearest_town():
    assert nearest_town(18.53, 73.85, 40).label == "Pune, Maharashtra, India"
    assert nearest_town(28.65, 77.22, 40).label == "Delhi, India"
    assert nearest_town(51.5, -0.12, 40) is None  # never a wrong name
    assert nearest_town(18.75, 74.0, 3000).accuracy_km > 20  # says how rough it is


async def test_shared_place_keeps_the_town_and_never_the_position(web, db):
    api = web()
    ana = await new_user(api, "place")
    res = await api.post(f"{SEC}/location", headers=ana["auth"], json=PUNE)
    assert res.status_code == 200 and res.json()["location"] == "Pune, Maharashtra, India"
    assert res.json()["location_source"] == "browser"
    row = (await db.execute(text("SELECT * FROM user_sessions WHERE user_id = :u"), {"u": ana["id"]})).mappings().one()
    assert not any("18.5" in str(v) or "73.8" in str(v) for v in row.values())
    for bad in ({**PUNE, "latitude": 91}, {**PUNE, "accuracy": 90_000}, {"latitude": 51.5, "longitude": 0, "accuracy": 1}):
        assert (await api.post(f"{SEC}/location", headers=ana["auth"], json=bad)).status_code == 422
    assert (await api.post(f"{SEC}/location", json=PUNE)).status_code == 401
    assert (await api.delete(f"{SEC}/location", headers=ana["auth"])).status_code == 204
    assert (await api.get(f"{SEC}/sessions", headers=ana["auth"])).json()[0]["location"] is None


async def test_place_from_the_address_and_a_new_state(web, db, monkeypatch):
    api = web()
    ana = await new_user(api, "travel")
    await give_plan(db, ana["org"], max_devices_per_user=9)
    for city, region, new in (("Pune", "Maharashtra", False), ("Thane", "Maharashtra", False), ("Patna", "Bihar", True)):
        spot = Place(f"{city}, {region}, India", f"{region}, India", "ip", 50)
        monkeypatch.setattr(login_watch, "place_of_ip", lambda ip, spot=spot: spot)
        browser = web()
        assert (await login(browser, ana["email"])).status_code == 200
        mine = next(s for s in (await browser.get(f"{SEC}/sessions")).json() if s["is_current"])
        assert (mine["location"], mine["location_source"], mine["is_new_place"]) == (spot.label, "ip", new)


def test_address_database_answers_and_failures(monkeypatch):
    record = {"city": {"names": {"en": "Pune"}}, "subdivisions": [{"names": {"en": "Maharashtra"}}],
              "country": {"names": {"en": "India"}}, "location": {"accuracy_radius": 20}}

    class Book:
        def get(self, ip):
            return record if ip == "49.36.1.1" else None

    monkeypatch.setattr(places, "_reader", lambda: Book())
    assert places.place_of_ip("49.36.1.1") == Place("Pune, Maharashtra, India", "Maharashtra, India", "ip", 20)
    assert places.place_of_ip("8.8.8.8") is None
    assert places.place_of_ip("192.168.1.4") is None and places.place_of_ip("unknown") is None
    monkeypatch.setattr(places, "_reader", lambda: None)
    assert places.place_of_ip("49.36.1.1") is None


async def test_places_are_removed_after_180_days(web, db):
    api = web()
    old, other = await new_user(api, "old"), await new_user(api, "other")
    await api.post(f"{SEC}/location", headers=old["auth"], json=PUNE)
    await db.execute(text("UPDATE user_sessions SET created_at = now() - interval '181 days' WHERE user_id = :u"), {"u": old["id"]})
    await db.commit()
    assert (await login(web(), other["email"], sign_out_others=True)).status_code == 200  # anybody's login cleans up
    row = (await db.execute(select(UserSession).where(UserSession.user_id == old["id"]))).scalar_one()
    assert row.location is None and row.region is None


# ── New device, and "This was not me" ───────────────────────────────────────
async def test_new_browser_is_noticed_once(web, db, outbox):
    api = web()
    ana = await new_user(api, "device")
    await give_plan(db, ana["org"], max_devices_per_user=9)
    outbox.clear()
    (await db.get(User, ana["id"])).email_verified = True
    await db.commit()
    browser = web()
    for expected in (True, False):  # the second time the browser is known
        await login(browser, ana["email"])
        mine = next(s for s in (await browser.get(f"{SEC}/sessions")).json() if s["is_current"])
        assert mine["is_new_device"] is expected
    assert len(outbox) == 1 and outbox[0]["To"] == ana["email"]
    known = (await db.execute(select(KnownDevice.device_hash).where(KnownDevice.user_id == ana["id"]))).scalars().all()
    assert browser.cookies["device_id"] not in known  # only a fingerprint


async def test_unconfirmed_address_gets_no_link(web, db, outbox):
    api = web()
    ana = await new_user(api, "typo")
    outbox.clear()
    assert (await login(web(FIREFOX), ana["email"], sign_out_others=True)).status_code == 200
    assert outbox == []


async def test_not_me_closes_every_door(web, db, outbox):
    api = web()
    ana = await new_user(api, "victim")
    await give_plan(db, ana["org"], max_devices_per_user=9)
    (await db.get(User, ana["id"])).email_verified = True
    await db.commit()
    outbox.clear()
    thief = web(FIREFOX)
    await login(thief, ana["email"])
    token = link_token(outbox.pop())
    # The thief locks the owner out with an own second step.
    secret = (await thief.post(f"{MFA}/setup", json={"password": PASSWORD})).json()["secret"]
    assert (await thief.post(f"{MFA}/confirm", json={"code": code(secret)})).status_code == 200

    stranger = web()
    assert (await stranger.post(f"{SEC}/not-me", json={"token": "abc"})).status_code == 400
    assert (await stranger.post(f"{SEC}/not-me", json={"token": thief.cookies["access_token"]})).status_code == 400
    assert (await stranger.post(f"{SEC}/not-me", json={"token": token})).status_code == 200
    assert (await thief.get(f"{SEC}/sessions")).status_code == 401
    assert (await login(thief, ana["email"], code=code(secret, 1))).status_code == 401  # the old password is dead
    assert (await stranger.post(f"{SEC}/not-me", json={"token": token})).status_code == 400  # once

    reset = {"token": link_token(outbox.pop()), "new_password": "Brand-New-Pass-77"}
    assert (await stranger.post(f"{API}/auth/reset-password", json=reset)).status_code == 200
    res = await stranger.post(f"{API}/auth/login/json", json={"identifier": ana["email"], "password": "Brand-New-Pass-77"})
    assert res.status_code == 200, res.text  # and the thief's second step is gone


async def test_own_second_step_survives_not_me(web, db, outbox):
    api = web()
    ana = await new_user(api, "careful")
    await give_plan(db, ana["org"], max_devices_per_user=9)
    (await db.get(User, ana["id"])).email_verified = True
    await db.commit()
    secret, _ = await turn_on(api, ana)
    outbox.clear()
    await login(web(FIREFOX), ana["email"], code=code(secret))
    assert (await web().post(f"{SEC}/not-me", json={"token": link_token(outbox[0])})).status_code == 200
    assert (await db.get(User, ana["id"], populate_existing=True)).mfa_enabled


async def test_one_address_trying_many_accounts_is_paused(web, db):
    api = web()
    ana = await new_user(api, "target")
    bot = AsyncClient(transport=ASGITransport(app=app, client=("203.0.113.9", 1)), base_url="https://testserver")
    for i in range(login_watch.MAX_ACCOUNTS_TRIED):
        res = await bot.post(f"{API}/auth/login/json", json={"identifier": f"nobody{i}@example.com", "password": "Secret-typed-1"})
        assert res.status_code == 401
    blocked = await bot.post(f"{API}/auth/login/json", json={"identifier": ana["email"], "password": PASSWORD, "sign_out_others": True})
    assert blocked.status_code == 401 and blocked.json() == res.json()  # looks like any other refusal
    await bot.aclose()
    assert (await login(web(CHROME), ana["email"], sign_out_others=True)).status_code == 200  # others are not disturbed
    saved = (await db.execute(select(SecurityEvent).where(SecurityEvent.ip_address == "203.0.113.9"))).scalars().all()
    assert not any("nobody" in str(vars(e)) or "Secret-typed" in str(vars(e)) for e in saved)
    alarms = await db.execute(text("SELECT count(*) FROM audit_logs WHERE action = 'auth.guessing' AND ip_address = '203.0.113.9'"))
    assert alarms.scalar_one() == 1


# ── Team ────────────────────────────────────────────────────────────────────
async def test_team_logins_need_the_right_and_stay_inside_the_organization(web, db):
    api = web()
    boss, admin, worker, outsider = [await new_user(api, n) for n in ("boss", "admin", "worker", "outsider")]
    await give_plan(db, boss["org"], max_users=5, max_devices_per_user=3)
    await join(api, db, boss, admin, "admin")
    await join(api, db, boss, worker, "member")
    url = f"{SEC}/team-sessions?org_id={boss['org']}"
    await api.post(f"{SEC}/location", headers=worker["auth"], json=PUNE)

    assert (await api.get(url, headers=outsider["auth"])).status_code == 404
    assert (await api.get(url, headers=worker["auth"])).status_code == 403
    rows = {r["user_id"]: r for r in (await api.get(url, headers=admin["auth"])).json()}
    assert set(rows) == {boss["id"], admin["id"], worker["id"]}
    row = rows[worker["id"]]
    assert (row["location"], row["active_sessions"], row["devices_allowed"]) == ("Pune, Maharashtra, India", 1, 3)
    assert row["can_sign_out"] and not rows[boss["id"]]["can_sign_out"] and not rows[admin["id"]]["can_sign_out"]
    assert "ip_address" not in row

    def end(who, target, org=boss["org"]):
        return api.post(f"{SEC}/team/{target['id']}/sign-out?org_id={org}", headers=who["auth"])

    assert (await end(outsider, worker)).status_code == 404
    assert (await end(outsider, worker, outsider["org"])).status_code == 404  # not a member there
    assert (await end(worker, admin)).status_code == 403
    assert (await end(admin, boss)).status_code == 403
    assert (await end(admin, admin)).status_code == 400
    assert (await end(admin, worker)).status_code == 204
    assert (await api.get(f"{SEC}/sessions", headers=worker["auth"])).status_code == 401


async def test_login_history_is_private(web):
    api = web()
    ana, eve = await new_user(api, "hist"), await new_user(api, "eve")
    assert (await login(web(FIREFOX), ana["email"], sign_out_others=True)).status_code == 200
    rows = (await api.get(f"{SEC}/logins", headers=eve["auth"])).json()
    assert len(rows) == 1 and rows[0]["is_current"]
