"""The mail log, admin notices and the test email, and the numbers of the WhatsApp overview."""

import smtplib
from datetime import datetime, timedelta, timezone

import pytest
from sqlalchemy import select, text

from app.core import mailer
from app.core.config import get_settings
from app.core.mail_log import EmailDelivery, masked
from app.modules.email.models import EmailCampaign, EmailContact
from app.modules.whatsapp.models import (
    WhatsAppBroadcast, WhatsAppContact, WhatsAppConversation, WhatsAppConversationMessage,
)
from tests.integration.test_access_control import API, PASSWORD, give_plan, new_user
from tests.integration.test_logins import link_token, outbox  # noqa: F401
from tests.integration.test_security import db, join, web  # noqa: F401

MAIL = f"{API}/admin/email"


@pytest.fixture
def admins(monkeypatch):
    monkeypatch.setattr(get_settings(), "ADMIN_EMAILS", "one@example.com, two@example.com")


async def make_super(db, who):
    await db.execute(text('UPDATE "user" SET is_superuser = true WHERE id = :id'), {"id": who["id"]})
    await db.commit()


def test_address_is_masked():
    assert masked("ana.patil@example.com") == "a***@example.com"


def test_no_password_means_not_connected(monkeypatch):
    for key, value in {"SMTP_HOST": "x", "EMAIL_FROM": "a@b.c", "FRONTEND_URL": "http://x", "SMTP_USERNAME": "a@b.c", "SMTP_PASSWORD": ""}.items():
        monkeypatch.setattr(get_settings(), key, value)
    assert not mailer.email_is_configured()
    monkeypatch.setattr(get_settings(), "SMTP_PASSWORD", "secret")
    assert mailer.email_is_configured()


async def test_new_customer_tells_the_owners_and_is_noted(web, db, outbox, admins):
    api = web()
    ana = await new_user(api, "ana")
    notice = next(m for m in outbox if m["Subject"] == "New customer")
    assert notice["To"] == "one@example.com, two@example.com" and ana["email"] in notice.as_string()

    token = link_token(next(m for m in outbox if m["To"] == ana["email"]))
    res = await api.post(f"{API}/auth/verify-email", json={"token": token, "password": PASSWORD})
    assert res.status_code == 200, res.text
    assert outbox[-1]["Subject"].startswith("Welcome") and outbox[-1]["To"] == ana["email"]

    rows = list((await db.execute(select(EmailDelivery))).scalars())
    assert {"admin_notice", "verification", "welcome"} <= {r.kind for r in rows}
    assert not any(ana["email"] in r.recipient for r in rows)


async def test_name_cannot_add_a_header(web, outbox, admins):
    res = await web().post(f"{API}/auth/signup", json={"email": "bcc@example.com", "password": PASSWORD, "name": "X\r\nBcc: victim@example.com"})
    assert res.status_code in (201, 422)
    assert all(m["Bcc"] is None for m in outbox)


async def test_only_a_super_admin_can_test_email(web, db, outbox, monkeypatch):
    api = web()
    ana = await new_user(api, "ana")
    assert (await api.get(MAIL, headers=ana["auth"])).status_code == 403
    assert (await api.post(f"{MAIL}/test", headers=ana["auth"])).status_code == 403
    assert (await web().post(f"{MAIL}/test")).status_code == 401

    await make_super(db, ana)
    outbox.clear()
    # An address in the request is ignored: the email goes to the person who asks.
    res = await api.post(f"{MAIL}/test?to=victim@example.com", headers=ana["auth"], json={"to": "victim@example.com"})
    assert res.status_code == 200, res.text
    assert [m["To"] for m in outbox] == [ana["email"]]

    def refuse(_):
        raise smtplib.SMTPAuthenticationError(535, b"bad password for ana")
    monkeypatch.setattr(mailer, "deliver", refuse)
    monkeypatch.setattr(get_settings(), "SMTP_PASSWORD", "top-secret-value")
    assert (await api.post(f"{MAIL}/test", headers=ana["auth"])).status_code == 502
    res = await api.get(MAIL, headers=ana["auth"])
    assert res.json()["deliveries"][0]["reason"] == "SMTPAuthenticationError"
    assert "top-secret-value" not in res.text and "bad password" not in res.text


async def test_dashboard_counts_only_this_organization(web, db):
    api = web()
    ana, eve = await new_user(api, "ana"), await new_user(api, "eve")
    now = datetime.now(timezone.utc)
    for who, factor in ((ana, 1), (eve, 100)):
        org = who["org"]
        contact = WhatsAppContact(org_id=org, phone="+910000000000")
        db.add_all([contact, EmailContact(org_id=org, email="x@example.com")])
        await db.flush()
        chat = WhatsAppConversation(org_id=org, contact_id=contact.id, status="OPEN")
        db.add_all([
            chat, WhatsAppConversation(org_id=org, contact_id=contact.id, status="CLOSED"),
            WhatsAppBroadcast(org_id=org, name="Now", status="SENT", sent_at=now, sent_count=10 * factor, delivered_count=8 * factor, read_count=5 * factor, failed_count=2 * factor),
            WhatsAppBroadcast(org_id=org, name="Old", status="SENT", sent_at=now - timedelta(days=90), sent_count=3),
            WhatsAppBroadcast(org_id=org, name="Going", status="SENDING", total_recipients=7, sent_count=0),
            EmailCampaign(org_id=org, name="Mail", subject="s", status="SENT", sent_at=now, sent_count=4, opened_count=1),
        ])
        await db.flush()
        db.add_all([
            WhatsAppConversationMessage(org_id=org, conversation_id=chat.id, direction=way, status=state)
            for way, state in (("INBOUND", "SENT"), ("OUTBOUND", "READ"), ("OUTBOUND", "FAILED"), ("OUTBOUND", "QUEUED"))
        ])
    await db.commit()

    res = await api.get(f"{API}/whatsapp/dashboard", headers=ana["auth"])
    assert res.status_code == 200, res.text
    data = res.json()
    assert (data["contacts"], data["campaigns"], data["open_chats"], data["queue"]) == (2, 4, 1, 8)
    assert data["whatsapp"] == {"sent": 14, "delivered": 9, "read": 6, "replies": 1, "failed": 3, "today": 11, "month": 11}
    assert data["email"]["sent"] == 4 and data["email"]["opened"] == 1
    assert len(data["days"]) == 14
    last = data["days"][-1]
    assert (last["whatsapp"], last["email"], last["replies"], last["failed"]) == (11, 4, 1, 3)
    assert {s["status"]: s["count"] for s in data["statuses"]} == {"SENT": 2, "SENDING": 1}
    assert data["latest"][0]["name"] == "Going"
    # Somebody else's organization, asked for by its number.
    res = await api.get(f"{API}/whatsapp/dashboard", headers={**ana["auth"], "X-Org-Id": str(eve["org"])})
    assert res.status_code == 404


async def test_dashboard_hides_the_activity_from_members(web, db):
    api = web()
    ana, bo, cy = [await new_user(api, name) for name in ("ana", "bo", "cy")]
    await give_plan(db, ana["org"], max_users=5)
    await join(api, db, ana, bo, "member")
    await join(api, db, ana, cy, "finance")
    org = {"X-Org-Id": str(ana["org"])}
    assert (await api.get(f"{API}/whatsapp/dashboard", headers={**ana["auth"], **org})).json()["activity"]
    assert (await api.get(f"{API}/whatsapp/dashboard", headers={**bo["auth"], **org})).json()["activity"] is None
    assert (await api.get(f"{API}/whatsapp/dashboard", headers={**cy["auth"], **org})).status_code == 403
