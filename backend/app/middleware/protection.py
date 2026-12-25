"""Request checks that run before any endpoint: size, origin, speed, and safe headers."""

import json
import time
from collections import defaultdict, deque

from fastapi import Request
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from app.core.client import chosen_org, client_ip
from app.core.config import get_settings

API = "/api/v1"
MAX_BODY = 1_000_000
WEBHOOK = f"{API}/whatsapp/webhook"
BODY_LIMITS = {WEBHOOK: 3_000_000}  # Meta sends up to 3 MB at once

# (method, path, calls, seconds) per address. Everything else shares GENERAL.
LIMITS = {
    f"{API}/auth/login": (20, 300),
    f"{API}/auth/login/json": (20, 300),
    f"{API}/auth/signup": (10, 3600),
    f"{API}/auth/forgot-password": (10, 3600),
    f"{API}/auth/reset-password": (20, 3600),
    f"{API}/auth/verify-email": (20, 3600),
    f"{API}/auth/verify-email/resend": (10, 3600),
    f"{API}/auth/change-password": (10, 3600),
    f"{API}/auth/social/continue": (20, 300),
    f"{API}/auth/mfa/setup": (10, 3600),
    f"{API}/security/not-me": (10, 3600),
    f"{API}/organizations/invitations/accept": (20, 3600),
    f"{API}/admin/email/test": (5, 3600),
    f"{API}/billing/coupons/validate": (20, 3600),
    f"{API}/whatsapp/account": (20, 3600),
    f"{API}/whatsapp/account/register": (10, 3600),
    WEBHOOK: (6000, 60),  # all customers together, from a few addresses of Meta
}
GENERAL = (600, 60)

HEADERS = [
    (b"x-content-type-options", b"nosniff"),
    (b"x-frame-options", b"DENY"),
    (b"referrer-policy", b"no-referrer"),
    (b"cross-origin-resource-policy", b"same-site"),
    (b"cache-control", b"no-store"),
]


class RateLimiter:
    """Sliding window kept in this process. With several workers each keeps its own count."""

    def __init__(self) -> None:
        self.hits: dict[tuple[str, str], deque[float]] = defaultdict(deque)

    def allow(self, key: tuple[str, str], calls: int, seconds: int) -> bool:
        now = time.monotonic()
        if len(self.hits) > 50_000:  # Never let made-up addresses fill the memory.
            self.hits = defaultdict(deque, {k: v for k, v in self.hits.items() if v and now - v[-1] < 3600})
        window = self.hits[key]
        while window and now - window[0] > seconds:
            window.popleft()
        if len(window) >= calls:
            return False
        window.append(now)
        return True


limiter = RateLimiter()


class TooLarge(Exception):
    pass


class ProtectionMiddleware:
    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        settings = get_settings()
        request = Request(scope)
        path = scope["path"].rstrip("/")
        org = request.headers.get("x-org-id", "")
        chosen_org.set(int(org) if org.isascii() and org.isdigit() and len(org) < 10 else None)
        started = False

        async def safe_send(message: Message) -> None:
            nonlocal started
            if message["type"] == "http.response.start":
                started = True
                present = {name.lower() for name, _ in message["headers"]}
                extra = [h for h in HEADERS if h[0] not in present]
                if not settings.is_development:
                    extra.append((b"strict-transport-security", b"max-age=63072000; includeSubDomains"))
                message = {**message, "headers": [*message["headers"], *extra]}
            await send(message)

        async def refuse(status: int, detail: str) -> None:
            body = json.dumps({"detail": detail}).encode()
            headers = [(b"content-type", b"application/json"), (b"content-length", str(len(body)).encode())]
            if status == 429:
                headers.append((b"retry-after", b"60"))
            await safe_send({"type": "http.response.start", "status": status, "headers": headers})
            await safe_send({"type": "http.response.body", "body": body})

        # A browser always names the page a change came from. Refuse other sites' pages.
        origin = request.headers.get("origin")
        if scope["method"] not in ("GET", "HEAD", "OPTIONS") and origin and request.headers.get("cookie"):
            if origin not in settings.ALLOWED_ORIGINS:
                await refuse(403, "This request came from another website.")
                return

        if settings.RATE_LIMIT_ENABLED and path.startswith(API) and scope["method"] != "OPTIONS":
            ip = client_ip(request)
            if ":" in ip:  # One IPv6 customer owns a whole /64, so count that.
                ip = ":".join(ip.split(":")[:4])
            calls, seconds = LIMITS.get(path, GENERAL) if scope["method"] == "POST" else GENERAL
            bucket = path if scope["method"] == "POST" and path in LIMITS else "general"
            if not limiter.allow((ip, bucket), calls, seconds):
                await refuse(429, "Too many requests. Please wait a little and try again.")
                return

        most = BODY_LIMITS.get(path, MAX_BODY)
        length = request.headers.get("content-length", "0")
        if not (length.isascii() and length.isdigit()) or int(length) > most:
            await refuse(413, "This request is too large.")
            return

        size = 0

        async def counted() -> Message:
            nonlocal size
            message = await receive()
            size += len(message.get("body", b""))
            if size > most:  # Sent in pieces, without saying how long it is.
                raise TooLarge
            return message

        try:
            await self.app(scope, counted, safe_send)
        except TooLarge:
            if not started:
                await refuse(413, "This request is too large.")
