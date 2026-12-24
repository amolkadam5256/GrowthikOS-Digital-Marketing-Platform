"""Call every GET endpoint with a real session: none may answer with a server error."""

import re

from sqlalchemy import update

from app.main import app
from app.modules.users.models import User
from tests.integration.test_access_control import new_user


async def test_get_endpoints_do_not_crash(client, db_session):
    user = await new_user(client, "walker")
    await db_session.execute(update(User).where(User.id == user["id"]).values(is_superuser=True))
    broken = []
    paths = [r.path for r in app.routes if "GET" in getattr(r, "methods", ()) and r.path.startswith("/api/")]
    assert len(paths) > 50
    for path in paths:
        url = re.sub(r"\{org_id\}", str(user["org"]), path)
        url = re.sub(r"\{[^}]+\}", "1", url)
        try:
            res = await client.get(url, headers=user["auth"])
            if res.status_code >= 500:
                broken.append(f"{path}: {res.status_code}")
        except Exception as exc:  # noqa: BLE001 - collect them all, then fail once
            broken.append(f"{path}: {type(exc).__name__}: {str(exc)[:160]}")
            await db_session.rollback()
    assert not broken, "\n".join(broken)


async def test_contact_lists_accept_the_page_size_the_screens_ask_for(client):
    user = await new_user(client, "lister")
    for tool in ("whatsapp", "email"):
        res = await client.get(f"/api/v1/{tool}/contacts?limit=500", headers=user["auth"])
        assert res.status_code != 422, f"{tool}: {res.text}"
