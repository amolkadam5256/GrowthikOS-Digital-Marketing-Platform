"""Talks to Meta's Graph API. Tokens go in a header, and nothing of a request is ever logged."""

from __future__ import annotations

import hashlib
import hmac
import logging

import httpx

from app.core.config import get_settings

# At INFO, httpx writes every address with its query, and Meta wants secrets there.
logging.getLogger("httpx").setLevel(logging.WARNING)

# What Meta's error numbers mean for the customer. The screens turn these words into sentences.
# developers.facebook.com/documentation/business-messaging/whatsapp/support/error-codes
PROBLEMS = {
    0: "token", 190: "token", 3: "permission", 10: "permission", 131005: "permission",
    368: "restricted", 131031: "restricted", 131042: "payment", 131045: "register", 133010: "register",
    131048: "spam_limit", 131064: "spam_limit",
    132000: "template", 132001: "template", 132005: "template", 132007: "template", 132012: "template",
    132015: "template_paused", 132016: "template_paused",
    131026: "unreachable", 131047: "window", 131049: "too_many_offers", 131050: "stopped", 130472: "experiment",
    4: "busy", 80007: "busy", 130429: "busy", 131056: "busy", 131016: "busy", 131000: "busy", 1: "busy", 2: "busy",
}
ACCOUNT = {"token", "permission", "restricted", "payment", "register", "spam_limit"}  # nothing can be sent
CAMPAIGN = ACCOUNT | {"template", "template_paused"}  # every other message of the broadcast would fail too


class MetaError(Exception):
    """Meta said no. ``problem`` is a word from PROBLEMS, ``detail`` is Meta's own sentence."""

    def __init__(self, problem: str, detail: str = "") -> None:
        super().__init__(problem)
        self.problem, self.detail = problem, detail


class NoAnswer(Exception):
    """The connection broke after the request left, so nobody knows whether Meta did it."""


def problem_of(code: int | None, http_status: int = 400) -> str:
    if code in PROBLEMS:
        return PROBLEMS[code]
    if code is not None and 200 <= code <= 299:
        return "permission"
    return "busy" if http_status >= 500 or http_status == 429 else "refused"


def new_client() -> httpx.AsyncClient:
    return httpx.AsyncClient(timeout=httpx.Timeout(20, connect=10), follow_redirects=False)


async def call(
    method: str, path: str, token: str | None, *, json: dict | None = None, params: dict | None = None,
    client: httpx.AsyncClient | None = None,
) -> dict:
    settings = get_settings()
    url = f"{settings.META_GRAPH_URL}/{settings.META_GRAPH_VERSION}/{path}"
    headers = {"Authorization": f"Bearer {token}"} if token else {}
    own = client is None
    client = client or new_client()
    try:
        res = await client.request(method, url, headers=headers, json=json, params=params)
    except (httpx.ConnectError, httpx.ConnectTimeout, httpx.PoolTimeout):
        raise MetaError("busy") from None  # it never left, so trying again is safe
    except httpx.HTTPError:
        raise NoAnswer from None
    finally:
        if own:
            await client.aclose()
    try:
        data = res.json()
    except ValueError:
        data = None
    if not isinstance(data, dict):
        if res.is_success:
            raise NoAnswer
        raise MetaError(problem_of(None, res.status_code))
    error = data.get("error")
    if res.is_success and not error:
        return data
    error = error if isinstance(error, dict) else {}
    code = error.get("code")
    more = error.get("error_data")
    detail = error.get("error_user_msg") or (more.get("details") if isinstance(more, dict) else None) or error.get("message") or ""
    raise MetaError(problem_of(code if isinstance(code, int) else None, res.status_code), str(detail)[:500])


def signed_by_meta(body: bytes, header: str | None) -> bool:
    """Only Meta knows the app secret, so only Meta can make this signature."""
    secret = get_settings().META_APP_SECRET
    if not secret or not header or not header.startswith("sha256="):
        return False
    wanted = hmac.new(secret.encode(), body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(wanted.encode(), header.removeprefix("sha256=").encode())


# ── Connecting ──────────────────────────────────────────────────────────────
async def token_for_code(code: str) -> str:
    s = get_settings()
    data = await call("GET", "oauth/access_token", None, params={
        "client_id": s.META_APP_ID, "client_secret": s.META_APP_SECRET, "code": code,
    })
    return str(data["access_token"])


async def token_facts(token: str) -> dict:
    """Which app a token belongs to and what it may do."""
    s = get_settings()
    data = await call("GET", "debug_token", f"{s.META_APP_ID}|{s.META_APP_SECRET}", params={"input_token": token})
    return data.get("data") or {}
