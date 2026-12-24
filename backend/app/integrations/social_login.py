"""Sign in with Google, Microsoft, Facebook and GitHub (OAuth 2 code flow with PKCE).

A provider appears in the app as soon as its client id and secret are in .env.
Provider tokens are used once to read the profile and are never stored.
"""

from __future__ import annotations

import base64
import hashlib
from dataclasses import dataclass
from urllib.parse import urlencode

import httpx

from app.core.config import get_settings


class SocialError(Exception):
    """The provider refused, or its answer cannot be used."""


@dataclass(frozen=True)
class Provider:
    name: str
    authorize: str
    token: str
    scope: str
    pkce: bool = True


PROVIDERS = {
    "google": Provider(
        "Google", "https://accounts.google.com/o/oauth2/v2/auth", "https://oauth2.googleapis.com/token", "openid email profile",
    ),
    "microsoft": Provider(
        "Microsoft", "https://login.microsoftonline.com/common/oauth2/v2.0/authorize",
        "https://login.microsoftonline.com/common/oauth2/v2.0/token", "openid email profile User.Read",
    ),
    "facebook": Provider(
        "Facebook", "https://www.facebook.com/v21.0/dialog/oauth", "https://graph.facebook.com/v21.0/oauth/access_token",
        "email public_profile",
    ),
    "github": Provider(
        "GitHub", "https://github.com/login/oauth/authorize", "https://github.com/login/oauth/access_token",
        "read:user user:email",
    ),
}


@dataclass(frozen=True)
class SocialProfile:
    provider: str
    id: str
    name: str
    email: str | None
    # True only when the provider itself guarantees that the person owns this address.
    email_verified: bool


def _keys(provider: str) -> tuple[str, str]:
    settings = get_settings()
    return getattr(settings, f"{provider.upper()}_CLIENT_ID"), getattr(settings, f"{provider.upper()}_CLIENT_SECRET")


def enabled_providers() -> list[str]:
    return [slug for slug in PROVIDERS if all(_keys(slug))]


def redirect_uri(provider: str) -> str:
    return f"{get_settings().API_PUBLIC_URL.rstrip('/')}/api/v1/auth/social/{provider}/callback"


def authorize_url(provider: str, state: str, verifier: str) -> str:
    spec = PROVIDERS[provider]
    challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode()
    query = {
        "client_id": _keys(provider)[0], "redirect_uri": redirect_uri(provider), "response_type": "code",
        "scope": spec.scope, "state": state, "code_challenge": challenge, "code_challenge_method": "S256",
    }
    if provider in ("google", "microsoft"):
        query["prompt"] = "select_account"
    return f"{spec.authorize}?{urlencode(query)}"


async def fetch_profile(provider: str, code: str, verifier: str, transport: httpx.AsyncBaseTransport | None = None) -> SocialProfile:
    """Swap the code for a token and read who signed in."""
    client_id, client_secret = _keys(provider)
    try:
        async with httpx.AsyncClient(timeout=10, transport=transport) as http:
            answer = await http.post(PROVIDERS[provider].token, headers={"Accept": "application/json"}, data={
                "grant_type": "authorization_code", "client_id": client_id, "client_secret": client_secret,
                "code": code, "redirect_uri": redirect_uri(provider), "code_verifier": verifier,
            })
            token = answer.json().get("access_token") if answer.status_code == 200 else None
            if not token:
                raise SocialError("The sign-in was not accepted.")
            http.headers["Authorization"] = f"Bearer {token}"
            return await READERS[provider](http)
    except (httpx.HTTPError, ValueError, KeyError, TypeError, AttributeError) as exc:
        raise SocialError("The sign-in service did not answer correctly.") from exc


async def _get(http: httpx.AsyncClient, url: str):
    answer = await http.get(url, headers={"Accept": "application/json", "User-Agent": "GrowthikOS"})
    answer.raise_for_status()
    return answer.json()


async def _google(http: httpx.AsyncClient) -> SocialProfile:
    me = await _get(http, "https://openidconnect.googleapis.com/v1/userinfo")
    return SocialProfile("google", str(me["sub"]), me.get("name") or "", me.get("email"), me.get("email_verified") is True)


async def _microsoft(http: httpx.AsyncClient) -> SocialProfile:
    # Any tenant admin can write any address into this profile, so it never counts as proof.
    me = await _get(http, "https://graph.microsoft.com/v1.0/me")
    return SocialProfile("microsoft", str(me["id"]), me.get("displayName") or "", me.get("mail"), False)


async def _facebook(http: httpx.AsyncClient) -> SocialProfile:
    me = await _get(http, "https://graph.facebook.com/v21.0/me?fields=id,name,email")
    return SocialProfile("facebook", str(me["id"]), me.get("name") or "", me.get("email"), False)


async def _github(http: httpx.AsyncClient) -> SocialProfile:
    me = await _get(http, "https://api.github.com/user")
    emails = await _get(http, "https://api.github.com/user/emails")
    email = next((e["email"] for e in emails if e.get("primary") and e.get("verified") is True), None)
    return SocialProfile("github", str(me["id"]), me.get("name") or me.get("login") or "", email, email is not None)


READERS = {"google": _google, "microsoft": _microsoft, "facebook": _facebook, "github": _github}
