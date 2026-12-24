"""Account emails, sent over SMTP so any provider works."""

from __future__ import annotations

import html
import logging
import smtplib
import ssl
from email.message import EmailMessage
from email.utils import formataddr, make_msgid

from app.core.config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()

BRAND = "GrowthikOS"


def email_is_configured() -> bool:
    return bool(settings.SMTP_HOST and settings.EMAIL_FROM and settings.FRONTEND_URL)


def frontend_link(path: str, token: str) -> str:
    """The token sits after ``#`` so browsers never send it to a server or log it."""
    return f"{settings.FRONTEND_URL.rstrip('/')}{path}#token={token}"


def build_message(to: str, subject: str, intro: str, button: str, link: str, note: str) -> EmailMessage:
    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = formataddr((settings.EMAIL_FROM_NAME, settings.EMAIL_FROM))
    msg["To"] = to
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


def deliver(msg: EmailMessage) -> None:
    """Send one message. Raises if the provider refuses it."""
    context = ssl.create_default_context()
    if settings.SMTP_SECURITY == "ssl":
        server = smtplib.SMTP_SSL(settings.SMTP_HOST, settings.SMTP_PORT, timeout=20, context=context)
    else:
        server = smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=20)
    with server:
        if settings.SMTP_SECURITY == "starttls":
            server.starttls(context=context)
        if settings.SMTP_USERNAME:
            server.login(settings.SMTP_USERNAME, settings.SMTP_PASSWORD)
        server.send_message(msg)


def _send_quietly(kind: str, msg: EmailMessage) -> None:
    """Background use: the request is already answered, so log a failure. Never log the link."""
    try:
        deliver(msg)
    except (OSError, smtplib.SMTPException) as exc:
        logger.error("Could not send %s email: %s", kind, type(exc).__name__)


def send_password_reset(to: str, token: str) -> None:
    _send_quietly("password reset", build_message(
        to,
        subject="Reset your password",
        intro="We received a request to reset the password of your account. Choose a new one with the button below.",
        button="Choose a new password",
        link=frontend_link("/reset-password", token),
        note="The link works once and expires in 1 hour. If you did not ask for this, ignore this email; your password stays the same.",
    ))


def send_invitation(to: str, inviter: str, organization: str, token: str) -> None:
    # These names are typed by users: collapse line breaks and keep them short.
    who, org = (" ".join(value.split())[:80] for value in (inviter, organization))
    _send_quietly("invitation", build_message(
        to,
        subject=f"Join {org} on {BRAND}",
        intro=f"{who} invited you to join {org}. Sign in or create an account with this email address, then accept.",
        button="Accept invitation",
        link=frontend_link("/accept-invite", token),
        note="The invitation expires in 7 days. If you do not know the sender, ignore this email.",
    ))


def send_verification(to: str, token: str) -> None:
    _send_quietly("verification", build_message(
        to,
        subject="Confirm your email address",
        intro="Please confirm that this email address belongs to you.",
        button="Confirm email address",
        link=frontend_link("/verify-email", token),
        note="The link expires in 24 hours. If you did not create an account, ignore this email.",
    ))
