"""Groups, contact file, saved answers, keywords and deals, and attempts to reach another organization's."""

from tests.integration.test_access_control import API, give_plan, new_user
from tests.integration.test_security import db, join, web  # noqa: F401

CRM = f"{API}/crm"
FILE = "Name;Mobile;Tags\nRavi;98765 43210;pune\nAsha;+91 98765 43211;\nRavi again;09876543210;\nNobody;12345;\n=cmd();9876543212;x\n"


async def test_import_group_and_export(web):
    api = web()
    ana = await new_user(api, "ana")
    h = ana["auth"]
    assert (await api.get(f"{CRM}/setup", headers=h)).json()["contacts"] is False
    no_consent = await api.post(f"{CRM}/contacts/import", headers=h, json={"csv": FILE, "consent": False})
    assert no_consent.status_code == 422

    res = await api.post(f"{CRM}/contacts/import", headers=h, json={"csv": FILE, "group": "Buyers", "consent": True})
    assert res.json() == {"added": 3, "already_there": 1, "wrong": 1, "wrong_rows": [5]}, res.text
    again = await api.post(f"{CRM}/contacts/import", headers=h, json={"csv": FILE, "group": "Buyers", "consent": True})
    assert again.json()["added"] == 0
    group = (await api.get(f"{CRM}/groups", headers=h)).json()[0]
    assert (group["name"], group["contacts"]) == ("Buyers", 3)

    ids = (await api.get(f"{CRM}/groups/{group['id']}/contacts", headers=h)).json()
    url = f"{CRM}/groups/{group['id']}/contacts"
    assert (await api.post(url, headers=h, json={"add": ids[:1], "remove": ids[1:]})).status_code == 204
    assert (await api.get(url, headers=h)).json() == ids[:1]

    text = (await api.post(f"{CRM}/contacts/export", headers=h)).json()["csv"]
    assert "+919876543210,Ravi,pune,yes" in text and "'=cmd()" in text
    setup = (await api.get(f"{CRM}/setup", headers=h)).json()
    assert setup["contacts"] and setup["groups"] and not setup["deals"]


async def test_bad_files(web):
    api = web()
    h = (await new_user(api, "ana"))["auth"]
    for text in ("name\nRavi", "\ufeff", "phone\n" + "9876543210\n" * 5001):
        res = await api.post(f"{CRM}/contacts/import", headers=h, json={"csv": text, "consent": True})
        assert res.status_code == 422, res.text


async def test_plan_limits_contacts(web, db):
    api = web()
    ana = await new_user(api, "ana")
    await give_plan(db, ana["org"], crm_contacts_limit=2)
    full = await api.post(f"{CRM}/contacts/import", headers=ana["auth"], json={"csv": FILE, "consent": True})
    assert full.status_code == 402
    add = lambda phone: api.post(f"{API}/whatsapp/contacts", headers=ana["auth"], json={"phone": phone})  # noqa: E731
    assert [(await add(p)).status_code for p in ("9876543210", "+919876543210", "abc", "9876543211", "9876543212")] == [201, 409, 422, 201, 402]


async def test_keywords(web):
    api = web()
    h = (await new_user(api, "ana"))["auth"]
    add = lambda **k: api.post(f"{CRM}/keywords", headers=h, json=k)  # noqa: E731
    price = (await add(keyword=" Price ", match="contains", reply="From 500")).json()
    await add(keyword="price list", match="contains", reply="Here is the list")
    await add(keyword="hi", match="exact", reply="Hello")
    assert (await add(keyword="PRICE", match="contains", reply="x")).status_code == 409
    say = lambda text: api.post(f"{CRM}/keywords/try", headers=h, json={"text": text})  # noqa: E731
    answers = [((await say(t)).json()["answer"] or {}).get("reply") for t in ("What PRICE?", "send price  list", "hi", "this")]
    assert answers == ["From 500", "Here is the list", "Hello", None]
    await api.put(f"{CRM}/keywords/{price['id']}", headers=h, json=price | {"active": False})
    assert (await say("price")).json()["answer"] is None


async def test_quick_replies_and_deals(web):
    api = web()
    h = (await new_user(api, "ana"))["auth"]
    reply = await api.post(f"{CRM}/quick-replies", headers=h, json={"shortcut": "Price", "message": "From 500"})
    assert reply.json()["shortcut"] == "/price"
    changed = await api.put(f"{CRM}/quick-replies/{reply.json()['id']}", headers=h, json={"shortcut": "/rate", "message": "New"})
    assert changed.json()["shortcut"] == "/rate"
    assert (await api.post(f"{CRM}/quick-replies", headers=h, json={"shortcut": "a b", "message": "x"})).status_code == 422
    deal = (await api.post(f"{CRM}/deals", headers=h, json={"title": "Bulk order", "value": 1500.5})).json()
    assert (await api.patch(f"{CRM}/deals/{deal['id']}", headers=h, json={"stage": "won"})).json()["stage"] == "won"
    assert (await api.patch(f"{CRM}/deals/{deal['id']}", headers=h, json={"stage": "gone"})).status_code == 422
    assert (await api.post(f"{CRM}/deals", headers=h, json={"title": "x", "value": -1})).status_code == 422


async def test_another_organization_gets_404(web):
    api = web()
    ana, eve = await new_user(api, "ana"), await new_user(api, "eve")
    a, e = ana["auth"], eve["auth"]
    contact = (await api.post(f"{API}/whatsapp/contacts", headers=a, json={"phone": "9876543210"})).json()["id"]
    made = {
        "groups": {"name": "G"}, "quick-replies": {"shortcut": "x", "message": "x"},
        "keywords": {"keyword": "x", "reply": "x"}, "deals": {"title": "x"},
    }
    for path, body in made.items():
        row = (await api.post(f"{CRM}/{path}", headers=a, json=body)).json()["id"]
        assert (await api.delete(f"{CRM}/{path}/{row}", headers=e)).status_code == 404, path
        assert (await api.get(f"{CRM}/{path}", headers=e)).json() == []
        made[path] = row
    assert (await api.get(f"{CRM}/groups/{made['groups']}/contacts", headers=e)).status_code == 404
    assert (await api.patch(f"{CRM}/deals/{made['deals']}", headers=e, json={"stage": "won"})).status_code == 404
    own = (await api.post(f"{CRM}/groups", headers=e, json={"name": "Mine"})).json()["id"]
    assert (await api.post(f"{CRM}/groups/{own}/contacts", headers=e, json={"add": [contact]})).status_code == 404
    assert (await api.post(f"{CRM}/deals", headers=e, json={"title": "x", "contact_id": contact})).status_code == 404
    assert (await api.get(f"{CRM}/deals", headers=e | {"X-Org-Id": str(ana["org"])})).status_code in (403, 404)


async def test_viewer_cannot_change_or_download(web, db):
    api = web()
    ana, vic = await new_user(api, "ana"), await new_user(api, "vic")
    await give_plan(db, ana["org"], max_users=5)
    assert (await join(api, db, ana, vic, "viewer")).status_code == 200
    h = vic["auth"] | {"X-Org-Id": str(ana["org"])}
    assert (await api.get(f"{CRM}/groups", headers=h)).status_code == 200
    for path, body in {
        "groups": {"name": "G"}, "contacts/export": None, "contacts/import": {"csv": FILE, "consent": True},
        "keywords": {"keyword": "x", "reply": "x"}, "deals": {"title": "x"},
    }.items():
        assert (await api.post(f"{CRM}/{path}", headers=h, json=body)).status_code == 403, path
