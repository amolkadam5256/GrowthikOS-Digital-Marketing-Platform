"""Account emails, sent over SMTP so any provider works."""

from __future__ import annotations

import asyncio
import html
import logging
import smtplib
import ssl
from datetime import datetime
from email.message import EmailMessage
from email.utils import formataddr, make_msgid

from app.core import mail_log
from app.core.config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()

BRAND = "GrowthikOS"


def email_is_configured() -> bool:
    has_login = bool(settings.SMTP_PASSWORD) or not settings.SMTP_USERNAME
    return bool(settings.SMTP_HOST and settings.EMAIL_FROM and settings.FRONTEND_URL and has_login)


def admin_addresses() -> list[str]:
    return [one.strip() for one in settings.ADMIN_EMAILS.split(",") if one.strip()]


def frontend_link(path: str, token: str) -> str:
    """The token sits after ``#`` so browsers never send it to a server or log it."""
    return f"{settings.FRONTEND_URL.rstrip('/')}{path}#token={token}"


def build_message(to: str, subject: str, intro: str, button: str, link: str, note: str) -> EmailMessage:
    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = formataddr((settings.EMAIL_FROM_NAME, settings.EMAIL_FROM))
    msg["To"] = to
    if settings.EMAIL_REPLY_TO:
        msg["Reply-To"] = settings.EMAIL_REPLY_TO
    msg["Message-ID"] = make_msgid(domain=settings.EMAIL_FROM.rpartition("@")[2] or None)
    msg.set_content(f"{intro}\n\n{button}: {link}\n\n{note}\n\n{BRAND}\n")
    url = html.escape(link, quote=True)
    msg.add_alternative(
        f"""<!doctype html>
<html><body style="margin:0;padding:32px 16px;background:#f4f4f5;font-family:Arial,Helvetica,sans-serif;color:#18181b">
<table role="presentation" align="center" width="100%" style="max-width:520px;background:#ffffff;border-radius:12px">
<tr><td style="padding:32px">
<p style="margin:0 0 24px;font-size:18px;font-weight:bold">{BRAND}</p>
<h1 style="margin:0 0 12px;font-size:22px">{html.escape(subject)}</h1>
<p style="margin:0 0 24px;font-size:15px;line-height:1.6">{html.escape(intro)}</p>
<p style="margin:0 0 24px"><a href="{url}" style="display:inline-block;padding:12px 24px;background:#d90b1c;color:#ffffff;border-radius:8px;text-decoration:none;font-weight:bold">{html.escape(button)}</a></p>
<p style="margin:0 0 16px;font-size:13px;line-height:1.6;color:#52525b">{html.escape(note)}</p>
<p style="margin:0;font-size:12px;line-height:1.6;color:#71717a">If the button does not work, copy this address into your browser:<br><a href="{url}" style="color:#71717a;word-break:break-all">{url}</a></p>
</td></tr></table></body></html>""",
        subtype="html",
    )
    return msg


def connect() -> smtplib.SMTP:
    """Open and sign in. Use it with ``with``, which also closes it."""
    context = ssl.create_default_context()
    if settings.SMTP_SECURITY == "ssl":
        server = smtplib.SMTP_SSL(settings.SMTP_HOST, settings.SMTP_PORT, timeout=20, context=context)
    else:
        server = smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=20)
    try:
        if settings.SMTP_SECURITY == "starttls":
            server.starttls(context=context)
        if settings.SMTP_USERNAME:
            server.login(settings.SMTP_USERNAME, settings.SMTP_PASSWORD)
    except BaseException:
        server.close()
        raise
    return server


def deliver(msg: EmailMessage) -> None:
    """Send one message. Raises if the provider refuses it."""
    with connect() as server:
        server.send_message(msg)


async def send(kind: str, msg: EmailMessage) -> bool:
    """Send and note the outcome. The request is usually already answered, so a failure is logged, never the link."""
    reason = None
    try:
        await asyncio.to_thread(deliver, msg)
    except (OSError, smtplib.SMTPException) as exc:
        reason = type(exc).__name__
        logger.error("Could not send %s email: %s", kind, reason)
    await mail_log.record(kind, msg["To"], reason)
    return reason is None


def test_message(to: str) -> EmailMessage:
    return build_message(
        to,
        subject="Test email",
        intro="Your email settings work.",
        button="Open the site",
        link=settings.FRONTEND_URL,
        note="Somebody with access to the server or the Growthik admin area asked for this test.",
    )


async def send_password_reset(to: str, token: str) -> None:
    await send("password_reset", build_message(
        to,
        subject="Reset your password",
        intro="We received a request to reset the password of your account. Choose a new one with the button below.",
        button="Choose a new password",
        link=frontend_link("/reset-password", token),
        note="The link works once and expires in 1 hour. If you did not ask for this, ignore this email; your password stays the same.",
    ))


async def send_invitation(to: str, inviter: str, organization: str, token: str) -> None:
    # These names are typed by users: collapse line breaks and keep them short.
    who, org = (" ".join(value.split())[:80] for value in (inviter, organization))
    await send("invitation", build_message(
        to,
        subject=f"Join {org} on {BRAND}",
        intro=f"{who} invited you to join {org}. Sign in or create an account with this email address, then accept.",
        button="Accept invitation",
        link=frontend_link("/accept-invite", token),
        note="The invitation expires in 7 days. If you do not know the sender, ignore this email.",
    ))


async def send_new_device(to: str, device: str, place: str | None, when: datetime, token: str) -> None:
    near = f" near {place}" if place else ""
    await send("new_device", build_message(
        to,
        subject="New sign-in to your account",
        intro=f"Your account was opened with {device}{near} on {when:%d %B %Y at %H:%M} UTC, on a device we have not seen before.",
        button="This was not me",
        link=frontend_link("/not-me", token),
        note="If it was you, ignore this email. The button signs out every device and emails you a link for a new password. It works once, for 7 days.",
    ))


async def send_verification(to: str, token: str) -> None:
    await send("verification", build_message(
        to,
        subject="Confirm your email address",
        intro="Please confirm that this email address belongs to you.",
        button="Confirm email address",
        link=frontend_link("/verify-email", token),
        note="The link expires in 24 hours. If you did not create an account, ignore this email.",
    ))


async def send_welcome(to: str, name: str) -> None:
    await send("welcome", build_message(
        to,
        subject=f"Welcome to {BRAND}",
        intro=f"Hello {' '.join(name.split())[:80]}, your email address is confirmed and your workspace is ready.",
        button="Open your workspace",
        link=f"{settings.FRONTEND_URL.rstrip('/')}/home",
        note="Tip: turn on two-step sign-in in the Security Center to protect your account.",
    ))


async def send_admin_notice(subject: str, text: str) -> None:
    """Something the Growthik owners should know. Goes to every address in ADMIN_EMAILS."""
    if not admin_addresses() or not email_is_configured():
        return
    await send("admin_notice", build_message(
        ", ".join(admin_addresses()),
        subject=subject,
        intro=" ".join(text.split())[:400],
        button="Open the admin area",
        link=f"{settings.FRONTEND_URL.rstrip('/')}/dashboard/admin",
        note="You get this because your address is in ADMIN_EMAILS on the server.",
    ))
