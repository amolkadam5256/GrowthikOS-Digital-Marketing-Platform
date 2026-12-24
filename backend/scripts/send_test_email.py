"""Check the SMTP settings in backend/.env:  python -m scripts.send_test_email you@example.com"""

import sys

from app.core import mailer

if len(sys.argv) != 2:
    raise SystemExit(__doc__)
if not mailer.email_is_configured():
    raise SystemExit("Set SMTP_HOST, EMAIL_FROM and FRONTEND_URL in backend/.env first.")

mailer.deliver(mailer.build_message(
    sys.argv[1],
    subject="Test email",
    intro="Your email settings work.",
    button="Open the site",
    link=mailer.settings.FRONTEND_URL,
    note="Sent by scripts/send_test_email.py.",
))
print("Accepted by the mail server. Check the inbox and the spam folder.")
