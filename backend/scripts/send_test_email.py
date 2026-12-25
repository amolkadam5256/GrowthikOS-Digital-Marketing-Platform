"""Check the SMTP settings in backend/.env:  python -m scripts.send_test_email you@example.com"""

import sys

from app.core import mailer

if len(sys.argv) != 2:
    raise SystemExit(__doc__)
if not mailer.email_is_configured():
    raise SystemExit("Set the SMTP values, EMAIL_FROM and FRONTEND_URL in backend/.env first.")

mailer.deliver(mailer.test_message(sys.argv[1]))
print("Accepted by the mail server. Check the inbox and the spam folder.")
