"""Facts about the caller: address, browser family and normalised login names."""

import hashlib
import re
from contextvars import ContextVar

from fastapi import Request

from app.core.config import get_settings

# Organization the app says it is working in (X-Org-Id). Set for every request by
# ProtectionMiddleware, and never trusted: current_org checks the membership.
chosen_org: ContextVar[int | None] = ContextVar("chosen_org", default=None)


def client_ip(request: Request) -> str:
    """Address of the caller.

    X-Forwarded-For can be written by anyone, so it is only read when we know
    how many of our own proxies add to it, and then counted from the right.
    """
    hops = get_settings().TRUSTED_PROXY_COUNT
    if hops > 0:
        chain = [part.strip() for part in request.headers.get("x-forwarded-for", "").split(",") if part.strip()]
        if len(chain) >= hops:
            return chain[-hops][:45]
    return (request.client.host if request.client else "unknown")[:45]


def user_agent(request: Request) -> str:
    return request.headers.get("user-agent", "")[:500]


def parse_device(ua: str) -> tuple[str, str, str]:
    """(device type, browser, operating system). Order matters: Edge also says Chrome."""
    low = ua.lower()
    os_name = next(
        (name for mark, name in (
            ("iphone", "iOS"), ("ipad", "iPadOS"), ("android", "Android"), ("windows", "Windows"),
            ("mac os", "macOS"), ("cros", "ChromeOS"), ("linux", "Linux"),
        ) if mark in low), "Unknown",
    )
    browser = next(
        (name for mark, name in (
            ("growthikos", "GrowthikOS app"), ("edg", "Edge"), ("opr/", "Opera"), ("samsungbrowser", "Samsung Internet"),
            ("firefox", "Firefox"), ("fxios", "Firefox"), ("crios", "Chrome"), ("chrome", "Chrome"), ("safari", "Safari"),
        ) if mark in low), "Unknown",
    )
    if "ipad" in low or "tablet" in low:
        device = "tablet"
    elif "mobile" in low or "iphone" in low or "android" in low:
        device = "mobile"
    else:
        device = "desktop"
    return device, browser, os_name


def device_fingerprint(request: Request) -> str:
    """Stays the same across browser updates, changes for another browser or system."""
    return hashlib.sha256("|".join(parse_device(user_agent(request))).encode()).hexdigest()


def normalize_email(value: str) -> str:
    return value.strip().lower()


def normalize_phone(value: str | None) -> str | None:
    """International form (+919876543210), or None. Ten digits alone are read as Indian."""
    if not value:
        return None
    text = re.sub(r"[\s\-().]", "", value)
    if text.startswith("00"):
        text = "+" + text[2:]
    if re.fullmatch(r"0?[6-9]\d{9}", text):
        text = "+91" + text[-10:]
    elif re.fullmatch(r"91[6-9]\d{9}", text):
        text = "+" + text
    return text if re.fullmatch(r"\+[1-9]\d{7,14}", text) else None
