"""Connect the mail account in backend/.env:  venv/bin/python -m scripts.setup_email

Asks for the app password without showing it, tries it at the mail server, and only
then writes it to backend/.env. The other settings must already be there.
On a Mac, add --window to type it in a small window that shows dots.
"""

import smtplib
import subprocess
import sys
from getpass import getpass
from pathlib import Path

from app.core import mailer

ENV = Path(__file__).resolve().parents[1] / ".env"
settings = mailer.settings

if not (settings.SMTP_HOST and settings.SMTP_USERNAME and settings.EMAIL_FROM and settings.FRONTEND_URL):
    raise SystemExit("Set SMTP_HOST, SMTP_USERNAME, EMAIL_FROM and FRONTEND_URL in backend/.env first.")

WINDOW = "--window" in sys.argv


def ask() -> str:
    if not WINDOW:
        return getpass("App password (nothing is shown while you type): ")
    text = f"Paste the new 16 letter Google app password of {settings.SMTP_USERNAME}"
    answer = subprocess.run(["osascript", "-e", (
        "on run argv\n"
        "activate\n"
        'return text returned of (display dialog (item 1 of argv) with title "GrowthikOS mail" default answer "" '
        'with hidden answer buttons {"Cancel", "Save"} default button "Save" cancel button "Cancel" giving up after 1500)\n'
        "end run"
    ), text], capture_output=True, text=True, check=False)
    if answer.returncode:
        closed = "-128" in answer.stderr  # what macOS answers after Cancel
        raise SystemExit("The window was closed. Nothing was changed." if closed else "The window could not open. Run this without --window.")
    return answer.stdout


print(f"Mail account: {settings.SMTP_USERNAME}")
settings.SMTP_PASSWORD = "".join(ask().split())
if not settings.SMTP_PASSWORD or any(sign in settings.SMTP_PASSWORD for sign in "\"'\\$#"):
    raise SystemExit("Empty, or with a sign that cannot stand in .env. Nothing was changed.")
try:
    with mailer.connect():
        pass
except smtplib.SMTPAuthenticationError:
    raise SystemExit("The mail server refused this password. Make it in the same account as above. Nothing was changed.") from None
except (OSError, smtplib.SMTPException) as exc:
    raise SystemExit(f"The mail server could not be reached ({type(exc).__name__}). Nothing was changed.") from None

lines = [line for line in ENV.read_text().splitlines() if not line.startswith("SMTP_PASSWORD=")]
ENV.write_text("\n".join([*lines, f'SMTP_PASSWORD="{settings.SMTP_PASSWORD}"']) + "\n")
ENV.chmod(0o600)
print("Works, and saved in backend/.env. Restart the backend now.")

if not WINDOW and input(f"Send a test email to {settings.EMAIL_FROM}? [y/N] ").strip().lower() == "y":
    mailer.deliver(mailer.test_message(settings.EMAIL_FROM))
    print("Accepted by the mail server. Check the inbox and the spam folder.")
