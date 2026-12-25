"""The WhatsApp connection against a pretended Meta, and attempts to abuse it. Real Meta is never called."""

import asyncio
import hashlib
import hmac
import json
import time
from datetime import datetime, timedelta, timezone

import httpx
import pytest
from sqlalchemy import select, update

from app.core.config import Settings, get_settings
from app.integrations import meta
from app.modules.billing.models import UsageLog
from app.modules.whatsapp.models import (
    WhatsAppAccount, WhatsAppBroadcast, WhatsAppContact, WhatsAppConversation, WhatsAppConversationMessage, WhatsAppMessage,
    WhatsAppTemplate,
)
from app.workers import whatsapp_sender
from tests.integration.test_access_control import API, give_plan, new_user
from tests.integration.test_security import db, join, web  # noqa: F401

WA = f"{API}/whatsapp"
SECRET, APP, TOKEN = "test-app-secret", "1234567890", "EAAtesttokentesttoken123"
numbers = iter(range(100_000_001, 200_000_000))


class Meta:
    """Answers like graph.facebook.com and remembers what it was asked."""

    def __init__(self) -> None:
        self.sent, self.calls, self.fail, self.templates = [], [], {}, []
        self.app, self.state, self.lost = APP, "CONNECTED", False
        self.owned: dict[str, str] = {}

    def no(self, code: int, http: int = 400, detail: str = "no"):
        return httpx.Response(http, json={"error": {"code": code, "message": detail}})

    def __call__(self, request: httpx.Request) -> httpx.Response:
        path = request.url.path.removeprefix("/v27.0/")
        body = json.loads(request.content) if request.content else {}
        self.calls.append((request.method, path, body))
        if path == "oauth/access_token":
            return httpx.Response(200, json={"access_token": TOKEN})
        if path == "debug_token":
            return httpx.Response(200, json={"data": {"is_valid": True, "app_id": self.app, "scopes": [
                "whatsapp_business_messaging", "whatsapp_business_management"]}})
        if request.headers.get("authorization") != f"Bearer {TOKEN}":
            return self.no(190, 401)
        place, _, what = path.partition("/")
        if what == "phone_numbers":
            return httpx.Response(200, json={"data": [
                {"id": number, "display_phone_number": "+91 90000 00000", "verified_name": "Shop", "quality_rating": "GREEN", "status": self.state}
                for number, waba in self.owned.items() if waba == place]})
        if what == "message_templates" and request.method == "GET":
            return httpx.Response(200, json={"data": self.templates})
        if what == "message_templates":
            return httpx.Response(200, json={"id": "777001", "status": "PENDING", "category": body["category"]})
        if what == "messages":
            if self.lost:
                raise httpx.ReadTimeout("gone")
            code = self.fail.get(body.get("to") or body.get("recipient")) or self.fail.get("*")
            if code:
                return self.no(code)
            self.sent.append(body)
            return httpx.Response(200, json={"messages": [{"id": f"wamid.{next(numbers)}"}]})
        return httpx.Response(200, json={"success": True})


@pytest.fixture
def graph(monkeypatch):
    fake, s = Meta(), get_settings()
    for key, value in {"META_APP_ID": APP, "META_APP_SECRET": SECRET, "WHATSAPP_VERIFY_TOKEN": "verify-me", "WHATSAPP_CONFIG_ID": "55"}.items():
        monkeypatch.setattr(s, key, value)
    monkeypatch.setattr(meta, "new_client", lambda: httpx.AsyncClient(transport=httpx.MockTransport(fake)))
    return fake


async def work(rounds: int = 3) -> None:
    async with meta.new_client() as client:
        for _ in range(rounds):
            await whatsapp_sender.run_once(client)


async def connected(api, graph, label="ana"):
    person = await new_user(api, label)
    person["waba"], person["number"] = str(next(numbers)), str(next(numbers))
    graph.owned[person["number"]] = person["waba"]
    res = await api.post(f"{WA}/account", headers=person["auth"], json={
        "waba_id": person["waba"], "phone_number_id": person["number"], "token": TOKEN})
    assert res.status_code == 200, res.text
    return person


def signed(body: bytes, secret=SECRET) -> dict:
    return {"X-Hub-Signature-256": "sha256=" + hmac.new(secret.encode(), body, hashlib.sha256).hexdigest(), "Content-Type": "application/json"}


async def notice(api, person, field="messages", **value):
    value.setdefault("metadata", {"phone_number_id": person["number"]})
    body = json.dumps({"object": "whatsapp_business_account", "entry": [
        {"id": person["waba"], "changes": [{"field": field, "value": value}]}]}).encode()
    res = await api.post(f"{WA}/webhook", content=body, headers=signed(body))
    assert res.status_code == 200, res.text


def says(text, who="919876543210", wamid=None, at=None, **more):
    return {"from": who, "id": wamid or f"wamid.in{next(numbers)}", "timestamp": str(int(at or time.time())), "type": "text", "text": {"body": text}, **more}


async def template(api, graph, person, body="Hi {{1}}, sale today", **more):
    graph.templates = [{"id": str(next(numbers)), "name": "offer", "status": "APPROVED", "category": "MARKETING", "language": "en",
                        "components": [{"type": "BODY", "text": body}], "parameter_format": "POSITIONAL", **more}]
    assert (await api.post(f"{WA}/templates/sync", headers=person["auth"])).status_code == 200
    return (await api.get(f"{WA}/templates", headers=person["auth"])).json()[0]["id"]


async def people(api, person, *phones):
    text = "phone,name\n" + "".join(f"{p},{n}\n" for p, n in phones)
    res = await api.post(f"{API}/crm/contacts/import", headers=person["auth"], json={"csv": text, "consent": True, "group": "All"})
    assert res.status_code == 200, res.text


async def broadcast(api, person, template_id, values=("{name}",), **more):
    made = (await api.post(f"{WA}/broadcasts", headers=person["auth"], json={"name": "Sale", "template_id": template_id})).json()["id"]
    return made, await api.post(f"{WA}/broadcasts/{made}/send", headers=person["auth"], json={"values": list(values), "no_name": "friend", **more})


async def used(db, person) -> int:
    return (await db.execute(select(UsageLog.quantity).where(UsageLog.org_id == person["org"], UsageLog.metric == "whatsapp_messages"))).scalar_one_or_none() or 0


# ── Connecting ──────────────────────────────────────────────────────────────
async def test_token_is_encrypted_and_never_shown(web, db, graph):
    api = web()
    ana = await connected(api, graph)
    row = (await db.execute(select(WhatsAppAccount).where(WhatsAppAccount.org_id == ana["org"]))).scalar_one()
    assert TOKEN not in row.token and row.status == "CONNECTED"
    seen = await api.get(f"{WA}/account", headers=ana["auth"])
    assert TOKEN not in seen.text and SECRET not in seen.text and row.token not in seen.text
    assert seen.json()["account"]["phone"] == "+91 90000 00000" and seen.json()["one_click"]["config_id"] == "55"
    assert ("POST", f"{ana['waba']}/subscribed_apps", {}) in graph.calls


async def test_only_owner_and_admin_connect_and_a_number_has_one_owner(web, db, graph):
    api = web()
    ana, eve = await connected(api, graph), await new_user(api, "eve")
    data = {"waba_id": ana["waba"], "phone_number_id": ana["number"], "token": TOKEN}
    assert (await api.post(f"{WA}/account", headers=eve["auth"], json=data)).status_code == 409
    stolen = {**eve["auth"], "X-Org-Id": str(ana["org"])}
    for method, path in (("GET", "account"), ("DELETE", "account"), ("POST", "templates/sync")):
        assert (await api.request(method, f"{WA}/{path}", headers=stolen)).status_code == 404

    await give_plan(db, ana["org"], max_users=3)
    bo = await new_user(api, "bo")
    assert (await join(api, db, ana, bo)).status_code == 200
    member = {**bo["auth"], "X-Org-Id": str(ana["org"])}
    seen = await api.get(f"{WA}/account", headers=member)
    assert seen.status_code == 200 and seen.json()["may_connect"] is False
    assert (await api.delete(f"{WA}/account", headers=member)).status_code == 403
    assert (await api.post(f"{WA}/account", headers=member, json=data)).status_code == 403
    assert (await api.delete(f"{WA}/account", headers=ana["auth"])).status_code == 204


async def test_wrong_tokens_and_ids_are_refused(web, graph):
    api = web()
    ana = await new_user(api, "ana")
    data = {"waba_id": "1000001", "phone_number_id": "1000002", "token": TOKEN}
    assert (await api.post(f"{WA}/account", headers=ana["auth"], json=data)).status_code == 422  # not a number of this account
    graph.app = "999"
    graph.owned["1000002"] = "1000001"
    assert "not made for our" in (await api.post(f"{WA}/account", headers=ana["auth"], json=data)).text
    for bad in ({"waba_id": "../me"}, {"waba_id": "1000001/x"}, {"token": "a b"}, {"code": "c" * 20}):
        assert (await api.post(f"{WA}/account", headers=ana["auth"], json=data | bad)).status_code == 422


async def test_new_number_needs_a_pin_that_is_not_saved(web, db, graph):
    api = web()
    graph.state = "PENDING"
    ana = await connected(api, graph)
    assert (await api.get(f"{WA}/account", headers=ana["auth"])).json()["account"]["status"] == "PIN_NEEDED"
    assert (await api.post(f"{WA}/account/register", headers=ana["auth"], json={"pin": "12"})).status_code == 422
    res = await api.post(f"{WA}/account/register", headers=ana["auth"], json={"pin": "482913"})
    assert res.json()["status"] == "CONNECTED" and "482913" not in res.text
    assert ("POST", f"{ana['number']}/register", {"messaging_product": "whatsapp", "pin": "482913"}) in graph.calls


def test_tokens_cannot_be_sent_to_another_server():
    with pytest.raises(ValueError):
        Settings(_env_file=None, SECRET_KEY="x" * 40, ENVIRONMENT="production", DEBUG=False, ALLOWED_ORIGINS="https://a.example",
                 META_GRAPH_URL="https://evil.example")


# ── Notices from Meta ───────────────────────────────────────────────────────
async def test_only_meta_can_send_notices(web, db, graph, monkeypatch):
    api = web()
    body = b'{"object":"whatsapp_business_account","entry":[]}'
    for headers in ({}, signed(body, "guess"), {"X-Hub-Signature-256": "sha256="}, {"X-Hub-Signature-256": "sha1=abc"}):
        assert (await api.post(f"{WA}/webhook", content=body, headers=headers)).status_code == 403
    assert (await api.post(f"{WA}/webhook", content=body + b" ", headers=signed(body))).status_code == 403
    assert (await api.post(f"{WA}/webhook", content=body, headers=signed(body))).status_code == 200
    assert (await api.post(f"{WA}/webhook", content=b"x", headers=signed(b"x"))).status_code == 400
    ask = {"hub.mode": "subscribe", "hub.verify_token": "verify-me", "hub.challenge": "42"}
    good = await api.get(f"{WA}/webhook", params=ask)
    assert good.text == "42" and good.headers["content-type"].startswith("text/plain")
    assert (await api.get(f"{WA}/webhook", params=ask | {"hub.verify_token": "x"})).status_code == 403
    monkeypatch.setattr(get_settings(), "META_APP_SECRET", "")
    monkeypatch.setattr(get_settings(), "WHATSAPP_VERIFY_TOKEN", "")
    assert (await api.post(f"{WA}/webhook", content=body, headers=signed(body, ""))).status_code == 403
    assert (await api.get(f"{WA}/webhook", params=ask | {"hub.verify_token": ""})).status_code == 403


async def test_message_arrives_once_and_only_in_its_own_inbox(web, db, graph):
    api = web()
    ana, eve = await connected(api, graph), await connected(api, graph, "eve")
    one = says("Price?\x00", wamid="wamid.once")
    names = [{"wa_id": "919876543210", "user_id": "IN.1", "profile": {"name": "Ravi"}}]
    await asyncio.gather(*(notice(api, ana, messages=[one], contacts=names) for _ in range(4)))
    chats = (await api.get(f"{WA}/conversations", headers=ana["auth"])).json()
    assert [(c["name"], c["phone"], c["unread_count"], c["last"]["body"]) for c in chats] == [("Ravi", "+919876543210", 1, "Price?")]
    assert chats[0]["opt_in"] is False  # writing is not agreeing to offers
    assert (await api.get(f"{WA}/conversations", headers=eve["auth"])).json() == []
    chat = chats[0]["id"]
    for method, path, data in (
        ("GET", "", None), ("GET", "/messages", None), ("PATCH", "", {"status": "CLOSED"}), ("GET", "/notes", None),
        ("POST", "/messages", {"key": "12345678", "body": "x"}), ("POST", "/notes", {"body": "x"}),
    ):
        assert (await api.request(method, f"{WA}/conversations/{chat}{path}", headers=eve["auth"], json=data)).status_code == 404
    assert (await api.patch(f"{WA}/conversations/{chat}", headers=ana["auth"], json={"assigned_to": eve["id"]})).status_code == 404


async def test_odd_notices_do_not_lose_the_others(web, graph):
    api = web()
    ana = await connected(api, graph)
    await notice(api, ana, messages=[
        {"id": "wamid.a"}, {"id": "wamid.b", "timestamp": "never", "type": "text", "from": "1"}, says("x", who="hello"),
        {"id": "wamid.c", "type": "hologram", "timestamp": "1", "from": "919876500001", "hologram": None},
        {"id": "wamid.d", "type": "image", "timestamp": str(int(time.time())), "from": "919876500002", "image": {"id": "1", "caption": "bill"}},
        says("fine", who="919876500003"),
    ])
    chats = (await api.get(f"{WA}/conversations", headers=ana["auth"])).json()
    assert {(c["phone"][-1], c["last"]["type"], c["last"]["body"]) for c in chats} == {
        ("1", "UNSUPPORTED", None), ("2", "IMAGE", "bill"), ("3", "TEXT", "fine")}


async def test_person_without_a_number_can_write_and_get_an_answer(web, db, graph):
    api = web()
    ana = await connected(api, graph)
    hidden = says("hello", from_user_id="IN.98765")
    del hidden["from"]
    await notice(api, ana, messages=[hidden], contacts=[{"user_id": "IN.98765", "profile": {"name": "Asha"}}])
    chat = (await api.get(f"{WA}/conversations", headers=ana["auth"])).json()[0]
    assert (chat["name"], chat["phone"]) == ("Asha", None)
    assert (await api.get(f"{WA}/contacts", headers=ana["auth"])).status_code == 200
    assert (await api.post(f"{API}/crm/contacts/export", headers=ana["auth"])).status_code == 200
    await api.post(f"{WA}/conversations/{chat['id']}/messages", headers=ana["auth"], json={"key": "12345678", "body": "Hi Asha"})
    await work()
    assert graph.sent[0]["recipient"] == "IN.98765" and "to" not in graph.sent[0]
    # Later the number is known: still the same person.
    await notice(api, ana, messages=[says("me again", from_user_id="IN.98765")])
    chats = (await api.get(f"{WA}/conversations", headers=ana["auth"])).json()
    assert len(chats) == 1 and chats[0]["phone"] == "+919876543210"


async def test_new_number_keeps_the_stop(web, db, graph):
    api = web()
    ana = await connected(api, graph)
    await notice(api, ana, messages=[says("STOP", from_user_id="IN.1")])
    await notice(api, ana, messages=[{"from": "919876543210", "id": "wamid.sys1", "timestamp": "1", "type": "system", "system": {
        "type": "user_changed_number", "wa_id": "919876500009", "user_id": "IN.2", "previous_user_id": "IN.1"}}])
    person = (await db.execute(select(WhatsAppContact).where(WhatsAppContact.org_id == ana["org"]))).scalar_one()
    assert (person.phone, person.wa_user_id, person.opt_in) == ("+919876500009", "IN.2", False)
    await api.delete(f"{WA}/contacts/{person.id}", headers=ana["auth"])
    back = await api.post(f"{WA}/contacts", headers=ana["auth"], json={"phone": "+919876500009"})
    assert back.json()["opt_in"] is False
    assert (await api.post(f"{WA}/contacts/{back.json()['id']}/agree", headers=ana["auth"])).status_code == 409


async def test_consent_of_a_person_who_wrote_first(web, graph):
    api = web()
    ana, eve = await connected(api, graph), await new_user(api, "eve")
    await notice(api, ana, messages=[says("hello")])
    person = (await api.get(f"{WA}/contacts", headers=ana["auth"])).json()[0]
    assert person["opt_in"] is False
    assert (await api.post(f"{WA}/contacts/{person['id']}/agree", headers=eve["auth"])).status_code == 404
    assert (await api.post(f"{WA}/contacts/{person['id']}/agree", headers=ana["auth"])).json()["opt_in"] is True


# ── Answering ───────────────────────────────────────────────────────────────
async def test_answer_goes_out_once_and_its_status_only_moves_forward(web, db, graph):
    api = web()
    ana = await connected(api, graph)
    await notice(api, ana, messages=[says("hello")])
    chat = (await api.get(f"{WA}/conversations", headers=ana["auth"])).json()[0]["id"]
    url = f"{WA}/conversations/{chat}/messages"
    send = lambda: api.post(url, headers=ana["auth"], json={"key": "same-click", "body": "Hi"})  # noqa: E731
    assert {r.status_code for r in await asyncio.gather(*(send() for _ in range(4)))} == {202}
    await asyncio.gather(work(), work(), work())  # several senders at once
    assert [m["text"]["body"] for m in graph.sent] == ["Hi"] and graph.sent[0]["to"] == "+919876543210"
    assert await used(db, ana) == 1

    row = (await db.execute(select(WhatsAppConversationMessage).where(WhatsAppConversationMessage.once_key == "same-click"))).scalar_one()
    for status, wanted in (("read", "READ"), ("delivered", "READ"), ("sent", "READ"), ("failed", "READ")):
        await notice(api, ana, statuses=[{"id": row.external_message_id, "status": status, "timestamp": "1"}])
        assert (await api.get(url, headers=ana["auth"])).json()[-1]["status"] == wanted


async def test_after_a_day_only_a_template_may_be_sent(web, db, graph):
    api = web()
    ana = await connected(api, graph)
    await notice(api, ana, messages=[says("hello", at=time.time() - 25 * 3600)])
    chat = (await api.get(f"{WA}/conversations", headers=ana["auth"])).json()[0]
    url = f"{WA}/conversations/{chat['id']}/messages"
    late = await api.post(url, headers=ana["auth"], json={"key": "12345678", "body": "Hi"})
    assert late.status_code == 409 and "24 hours" in late.text
    made = await template(api, graph, ana)
    offer = {"key": "12345679", "template_id": made, "values": ["{name}"], "no_name": "friend"}
    assert (await api.post(url, headers=ana["auth"], json=offer)).status_code == 409  # never agreed
    await notice(api, ana, messages=[says("Start.", at=time.time() - 25 * 3600)])
    assert (await api.post(url, headers=ana["auth"], json=offer)).status_code == 202
    await work()
    assert graph.sent[0]["template"]["components"][0]["parameters"] == [{"type": "text", "text": "friend"}]


async def test_keyword_answers_but_two_robots_do_not_talk_for_ever(web, db, graph):
    api = web()
    ana = await connected(api, graph)
    await api.post(f"{API}/crm/keywords", headers=ana["auth"], json={"keyword": "price", "reply": "From 500"})
    await notice(api, ana, messages=[says("old price", at=time.time() - 7200)])
    for _ in range(8):
        await notice(api, ana, messages=[says("Price please")])
    await work()
    assert [m["text"]["body"] for m in graph.sent] == ["From 500"] * 5
    assert await used(db, ana) == 5


async def test_lost_answer_is_not_sent_again_and_a_later_notice_corrects_it(web, db, graph):
    api = web()
    ana = await connected(api, graph)
    await notice(api, ana, messages=[says("hello")])
    chat = (await api.get(f"{WA}/conversations", headers=ana["auth"])).json()[0]["id"]
    url = f"{WA}/conversations/{chat}/messages"
    graph.lost = True
    made = (await api.post(url, headers=ana["auth"], json={"key": "12345678", "body": "Hi"})).json()["id"]
    await work()
    graph.lost = False
    await work()
    last = (await api.get(url, headers=ana["auth"])).json()[-1]
    assert graph.sent == [] and (last["status"], last["problem"]) == ("FAILED", "no_answer")
    await notice(api, ana, statuses=[{"id": "wamid.late", "status": "delivered", "timestamp": "1", "biz_opaque_callback_data": made}])
    assert (await api.get(url, headers=ana["auth"])).json()[-1]["status"] == "DELIVERED"


async def test_a_mark_cannot_touch_another_organization(web, db, graph):
    api = web()
    ana, eve = await connected(api, graph), await connected(api, graph, "eve")
    await notice(api, ana, messages=[says("hello")])
    chat = (await api.get(f"{WA}/conversations", headers=ana["auth"])).json()[0]["id"]
    made = (await api.post(f"{WA}/conversations/{chat}/messages", headers=ana["auth"], json={"key": "12345678", "body": "Hi"})).json()["id"]
    await notice(api, eve, statuses=[{"id": "wamid.evil", "status": "failed", "timestamp": "1", "biz_opaque_callback_data": made}])
    assert (await api.get(f"{WA}/conversations/{chat}/messages", headers=ana["auth"])).json()[-1]["status"] == "QUEUED"
    await work()  # leave nothing waiting for the next test


# ── Templates ───────────────────────────────────────────────────────────────
async def test_templates_are_approved_by_meta_only(web, db, graph):
    api = web()
    ana = await connected(api, graph)
    add = lambda **more: api.post(f"{WA}/templates", headers=ana["auth"], json={"name": "Diwali Offer", "body": "Hi {{1}}!", **more})  # noqa: E731
    made = (await add(status="APPROVED")).json()
    assert (made["status"], made["name"]) == ("DRAFT", "diwali_offer")
    assert (await add(name="दिवाळी")).status_code == 422
    url = f"{WA}/templates/{made['id']}/submit"
    assert (await api.post(url, headers=ana["auth"])).status_code == 422  # no example
    made = (await add(examples=["Ravi"])).json()["id"]
    assert (await api.post(f"{WA}/templates/{made}/submit", headers=ana["auth"])).json()["status"] == "PENDING"
    asked = graph.calls[-1][2]
    assert asked["components"] == [{"type": "BODY", "text": "Hi {{1}}!", "example": {"body_text": [["Ravi"]]}}]
    assert (await api.post(f"{WA}/templates/{made}/submit", headers=ana["auth"])).status_code == 409

    eve = await connected(api, graph, "eve")
    await notice(api, eve, "message_template_status_update", event="APPROVED", message_template_id=777001)
    row = await db.get(WhatsAppTemplate, made)
    assert row.status == "PENDING"
    await notice(api, ana, "message_template_status_update", event="REJECTED", message_template_id=777001, reason="INVALID_FORMAT",
                 rejection_info={"reason": "Too short.", "recommendation": "Write more."})
    await db.refresh(row)
    assert (row.status, row.reason) == ("REJECTED", "Too short. Write more.")
    graph.templates = []
    await api.post(f"{WA}/templates/sync", headers=ana["auth"])
    await db.refresh(row)
    assert row.status == "DELETED"
    assert (await api.post(f"{WA}/templates/{made}/submit", headers=eve["auth"])).status_code == 404


# ── Broadcasts ──────────────────────────────────────────────────────────────
async def test_broadcast_reaches_each_person_who_agreed_once(web, db, graph):
    api = web()
    ana = await connected(api, graph)
    await people(api, ana, ("9876543210", "Ravi"), ("9876543211", ""), ("9876543212", "Stopper"), ("9876543213", "Late stop"))
    await notice(api, ana, messages=[says("थांबवा", who="919876543212")])
    made, res = await broadcast(api, ana, await template(api, graph, ana))
    assert res.json()["total_recipients"] == 3 and await used(db, ana) == 3
    assert (await api.post(f"{WA}/broadcasts/{made}/send", headers=ana["auth"], json={"values": ["x"]})).status_code == 409
    await notice(api, ana, "user_preferences", user_preferences=[
        {"wa_id": "919876543213", "category": "marketing_messages", "value": "stop", "timestamp": 1}])
    await asyncio.gather(work(), work())
    await work(1)
    said = {m["to"]: m["template"]["components"][0]["parameters"][0]["text"] for m in graph.sent}
    assert said == {"+919876543210": "Ravi", "+919876543211": "friend"} and len(graph.sent) == 2
    now = (await api.get(f"{WA}/broadcasts/{made}", headers=ana["auth"])).json()
    assert (now["status"], now["total_recipients"], now["sent_count"]) == ("SENT", 2, 2)
    assert await used(db, ana) == 2

    row = (await db.execute(select(WhatsAppMessage).where(WhatsAppMessage.broadcast_id == made, WhatsAppMessage.status == "SENT"))).scalars().first()
    for status in ("read", "delivered", "read"):
        await notice(api, ana, statuses=[{"id": row.external_message_id, "status": status, "timestamp": "1"}])
    now = (await api.get(f"{WA}/broadcasts/{made}", headers=ana["auth"])).json()
    assert (now["sent_count"], now["delivered_count"], now["read_count"], now["failed_count"]) == (2, 1, 1, 0)


async def test_plan_stops_a_broadcast_that_is_too_large(web, db, graph):
    api = web()
    ana = await connected(api, graph)
    await give_plan(db, ana["org"], whatsapp_limit=3)
    await people(api, ana, ("9876543210", "a"), ("9876543211", "b"))
    made = await template(api, graph, ana)
    results = await asyncio.gather(*(broadcast(api, ana, made) for _ in range(3)))
    assert sorted(res.status_code for _, res in results) == [200, 402, 402]
    assert await used(db, ana) == 2
    await work()
    assert len(graph.sent) == 2


async def test_payment_trouble_pauses_and_the_rest_goes_on_after_resume(web, db, graph):
    api = web()
    ana = await connected(api, graph)
    await people(api, ana, ("9876543210", "a"), ("9876543211", "b"))
    graph.fail["*"] = 131042
    made, _ = await broadcast(api, ana, await template(api, graph, ana))
    await work()
    now = (await api.get(f"{WA}/broadcasts/{made}", headers=ana["auth"])).json()
    assert (now["status"], now["problem"], now["failed_count"]) == ("PAUSED", "payment", 0)
    graph.fail.clear()
    assert (await api.post(f"{WA}/broadcasts/{made}/resume", headers=ana["auth"])).status_code == 200
    await work()
    assert len(graph.sent) == 2
    assert (await api.get(f"{WA}/broadcasts/{made}", headers=ana["auth"])).json()["status"] == "SENT"


async def test_bad_list_pauses_itself_and_stop_gives_the_rest_back(web, db, graph):
    api = web()
    ana = await connected(api, graph)
    await people(api, ana, *((f"98765432{i:02}", "x") for i in range(30)))
    graph.fail["*"] = 131026
    made, _ = await broadcast(api, ana, await template(api, graph, ana))
    await work(5)
    now = (await api.get(f"{WA}/broadcasts/{made}", headers=ana["auth"])).json()
    assert (now["status"], now["problem"]) == ("PAUSED", "many_failed") and 5 <= now["failed_count"] <= 10
    now = (await api.post(f"{WA}/broadcasts/{made}/stop", headers=ana["auth"])).json()
    assert now["status"] == "CANCELLED" and now["total_recipients"] == now["failed_count"]
    assert await used(db, ana) == 0


async def test_busy_meta_is_asked_again_later(web, db, graph):
    api = web()
    ana = await connected(api, graph)
    await people(api, ana, ("9876543210", "a"))
    graph.fail["*"] = 130429
    made, _ = await broadcast(api, ana, await template(api, graph, ana))
    await work()
    graph.fail.clear()
    await work()
    assert graph.sent == []  # it waits first
    await db.execute(update(WhatsAppMessage).where(WhatsAppMessage.broadcast_id == made).values(try_at=None))
    await db.commit()
    await work()
    assert len(graph.sent) == 1


async def test_scheduled_broadcast_starts_by_itself(web, db, graph):
    api = web()
    ana = await connected(api, graph)
    await people(api, ana, ("9876543210", "a"))
    later = (datetime.now(timezone.utc) + timedelta(hours=1)).isoformat()
    made, res = await broadcast(api, ana, await template(api, graph, ana), at=later)
    assert res.json()["status"] == "SCHEDULED"
    await work()
    assert graph.sent == []
    await db.execute(update(WhatsAppBroadcast).where(WhatsAppBroadcast.id == made).values(scheduled_at=datetime.now(timezone.utc)))
    await db.commit()
    await asyncio.gather(work(), work())
    assert len(graph.sent) == 1


async def test_crashed_message_is_never_sent_twice(web, db, graph):
    api = web()
    ana = await connected(api, graph)
    await people(api, ana, ("9876543210", "a"))
    made, _ = await broadcast(api, ana, await template(api, graph, ana))
    long_ago = datetime.now(timezone.utc) - timedelta(minutes=30)
    await db.execute(update(WhatsAppMessage).where(WhatsAppMessage.broadcast_id == made).values(status="SENDING", try_at=long_ago))
    await db.commit()
    await work()
    now = (await api.get(f"{WA}/broadcasts/{made}", headers=ana["auth"])).json()
    assert graph.sent == [] and (now["status"], now["failed_count"]) == ("SENT", 1)


async def test_ended_token_asks_to_connect_again(web, db, graph):
    api = web()
    ana = await connected(api, graph)
    await notice(api, ana, messages=[says("hello")])
    chat = (await api.get(f"{WA}/conversations", headers=ana["auth"])).json()[0]["id"]
    graph.fail["*"] = 190
    await api.post(f"{WA}/conversations/{chat}/messages", headers=ana["auth"], json={"key": "12345678", "body": "Hi"})
    await work()
    account = (await api.get(f"{WA}/account", headers=ana["auth"])).json()["account"]
    assert (account["status"], account["problem"]) == ("ERROR", "token")
    assert await used(db, ana) == 0


async def test_broadcast_cannot_use_a_strangers_group(web, db, graph):
    api = web()
    ana, eve = await new_user(api, "ana"), await new_user(api, "eve")
    group = (await api.post(f"{API}/crm/groups", headers=ana["auth"], json={"name": "VIP"})).json()["id"]
    assert (await api.post(f"{WA}/broadcasts", headers=eve["auth"], json={"name": "x", "group_id": group})).status_code == 404
    made = (await api.post(f"{WA}/broadcasts", headers=ana["auth"], json={"name": "x", "group_id": group})).json()["id"]
    for method, path in (("GET", "check"), ("POST", "stop"), ("POST", "resume"), ("POST", "send")):
        res = await api.request(method, f"{WA}/broadcasts/{made}/{path}", headers=eve["auth"], json={} if path == "send" else None)
        assert res.status_code == 404, path
    # A deleted group must not turn into "everybody".
    await api.delete(f"{API}/crm/groups/{group}", headers=ana["auth"])
    check = (await api.get(f"{WA}/broadcasts/{made}/check", headers=ana["auth"])).json()
    assert check["problem"] in ("no_group", "not_connected") and check["people"] == 0


async def test_chat_rows_have_one_conversation(web, db, graph):
    api = web()
    ana = await connected(api, graph)
    contact = (await api.post(f"{WA}/contacts", headers=ana["auth"], json={"phone": "9876543210"})).json()["id"]
    first = (await api.post(f"{WA}/conversations", headers=ana["auth"], json={"contact_id": contact})).json()["id"]
    await notice(api, ana, messages=[says("hello")])
    assert (await api.post(f"{WA}/conversations", headers=ana["auth"], json={"contact_id": contact})).json()["id"] == first
    rows = (await db.execute(select(WhatsAppConversation).where(WhatsAppConversation.org_id == ana["org"]))).scalars().all()
    assert len(rows) == 1
