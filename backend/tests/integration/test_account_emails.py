"""Reset and verification emails, delivered to a small real SMTP server."""

import re
import socketserver
import threading
from datetime import timedelta
from email import message_from_bytes, policy

import pytest
from sqlalchemy import select

from app.core.config import get_settings
from app.modules.users.models import User
from tests.integration.test_access_control import give_plan

API = "/api/v1/auth"
PASSWORD = "Str0ng-Test-Pass!"
NEW_PASSWORD = "An0ther-Test-Pass!"


class Inbox(socketserver.StreamRequestHandler):
    messages: list = []

    def handle(self):
        say = lambda line: self.wfile.write(line + b"\r\n")  # noqa: E731
        say(b"220 test")
        while line := self.rfile.readline():
            command = line[:4].upper().strip()
            if command == b"DATA":
                say(b"354 go")
                body = b""
                while (part := self.rfile.readline()) != b".\r\n":
                    body += part
                self.messages.append(message_from_bytes(body, policy=policy.default))
            say(b"221 bye" if command == b"QUIT" else b"250 ok")
            if command == b"QUIT":
                return


@pytest.fixture
def inbox(monkeypatch):
    Inbox.messages = []
    server = socketserver.ThreadingTCPServer(("127.0.0.1", 0), Inbox)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    for key, value in {
        "SMTP_HOST": "127.0.0.1", "SMTP_PORT": server.server_address[1], "SMTP_SECURITY": "none",
        "SMTP_USERNAME": "", "EMAIL_FROM": "no-reply@example.com", "FRONTEND_URL": "http://app.test",
    }.items():
        monkeypatch.setattr(get_settings(), key, value)
    yield Inbox.messages
    server.shutdown()
    server.server_close()


def link_token(message, path: str) -> str:
    for kind in ("plain", "html"):
        assert f"http://app.test{path}#token=" in message.get_body((kind,)).get_content()
    return re.search(r"#token=(\S+)", message.get_body(("plain",)).get_content())[1]


async def sign_up(client, email):
    res = await client.post(f"{API}/signup", json={"email": email, "password": PASSWORD, "name": "Test"})
    assert res.status_code == 201, res.text


async def test_verification_email_confirms_the_address(client, db_session, inbox):
    email = "verify-mail@example.com"
    await sign_up(client, email)
    assert len(inbox) == 1 and inbox[0]["To"] == email
    token = link_token(inbox[0], "/verify-email")

    # The link alone is not enough: a stranger may have used this address to sign up.
    alone = await client.post(f"{API}/verify-email", json={"token": token})
    assert alone.status_code == 403 and alone.json()["detail"]["code"] == "password_needed"
    assert (await client.post(f"{API}/verify-email", json={"token": token, "password": PASSWORD})).status_code == 200
    user = (await db_session.execute(select(User).where(User.email == email))).scalar_one()
    assert user.email_verified
    assert (await client.post(f"{API}/verify-email", json={"token": token})).status_code == 400


async def test_reset_email_changes_the_password_once(client, inbox):
    email = "reset-mail@example.com"
    await sign_up(client, email)
    assert (await client.post(f"{API}/forgot-password", json={"email": email})).status_code == 200
    token = link_token(inbox[1], "/reset-password")

    body = {"token": token, "new_password": NEW_PASSWORD}
    assert (await client.post(f"{API}/reset-password", json=body)).status_code == 200
    assert (await client.post(f"{API}/reset-password", json=body)).status_code == 400
    old = await client.post(f"{API}/login", data={"username": email, "password": PASSWORD})
    new = await client.post(f"{API}/login", data={"username": email, "password": NEW_PASSWORD})
    assert (old.status_code, new.status_code) == (401, 200)


async def test_unknown_address_gets_the_same_answer_and_no_email(client, inbox):
    await sign_up(client, "known-mail@example.com")
    known = await client.post(f"{API}/forgot-password", json={"email": "known-mail@example.com"})
    unknown = await client.post(f"{API}/forgot-password", json={"email": "nobody@example.com"})
    assert known.json() == unknown.json() and known.status_code == unknown.status_code
    assert len(inbox) == 2


async def test_repeat_requests_wait_a_minute(client, db_session, inbox):
    email = "repeat-mail@example.com"
    await sign_up(client, email)
    for _ in range(3):
        await client.post(f"{API}/forgot-password", json={"email": email})
    assert len(inbox) == 2

    user = (await db_session.execute(select(User).where(User.email == email))).scalar_one()
    user.verification_token_expires -= timedelta(seconds=61)
    await db_session.commit()
    await client.post(f"{API}/forgot-password", json={"email": email})
    assert len(inbox) == 3


async def test_without_smtp_reset_says_so_and_signup_still_works(client, monkeypatch):
    monkeypatch.setattr(get_settings(), "SMTP_HOST", "")
    await sign_up(client, "nosmtp@example.com")
    assert (await client.post(f"{API}/forgot-password", json={"email": "nosmtp@example.com"})).status_code == 503


async def test_mail_server_failure_does_not_break_signup(client, inbox, monkeypatch):
    monkeypatch.setattr(get_settings(), "SMTP_PORT", 1)
    await sign_up(client, "maildown@example.com")


async def test_invitation_email_lets_the_invited_person_join(client, db_session, inbox):
    async def sign_in(email):
        login = {"email": email, "password": PASSWORD}
        res = await client.post(f"{API}/login/json", json=login, headers={"X-Client-Type": "mobile"})
        return {"Authorization": f"Bearer {res.json()['access_token']}"}

    orgs = "/api/v1/organizations"
    await sign_up(client, "boss@example.com")
    await sign_up(client, "guest@example.com")
    await sign_up(client, "stranger@example.com")
    boss, guest, stranger = [await sign_in(f"{n}@example.com") for n in ("boss", "guest", "stranger")]
    org = (await client.get(f"{orgs}/me", headers=boss)).json()[0]["id"]
    invite = {"email": "guest@example.com", "role": "member"}
    await give_plan(db_session, org, max_users=100)

    # Unconfirmed accounts cannot make the server email strangers.
    assert (await client.post(f"{orgs}/{org}/invitations", headers=boss, json=invite)).status_code == 403
    user = (await db_session.execute(select(User).where(User.email == "boss@example.com"))).scalars().one()
    user.email_verified = True
    await db_session.flush()

    inbox.clear()
    res = await client.post(f"{orgs}/{org}/invitations", headers=boss, json=invite)
    assert res.status_code == 201, res.text
    assert res.json()["email_sent"] is True
    assert inbox[0]["To"] == "guest@example.com"
    token = {"token": link_token(inbox[0], "/accept-invite")}

    assert (await client.post(f"{orgs}/invitations/accept", headers=stranger, json=token)).status_code == 400
    assert (await client.post(f"{orgs}/invitations/accept", headers=guest, json=token)).status_code == 200
    assert len((await client.get(f"{orgs}/{org}/members", headers=boss)).json()) == 2

    many = {"invitations": [{"email": f"p{i}@example.com"} for i in range(50)]}
    assert (await client.post(f"{orgs}/{org}/invitations/bulk", headers=boss, json=many)).status_code == 429
