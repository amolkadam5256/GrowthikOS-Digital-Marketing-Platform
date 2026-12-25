# Email setup with Gmail, for any website

Sends account emails from your own Gmail: contact form, welcome, password reset, admin notices.
Replace everything written in `CAPITALS`. **This file holds no password. Keep it that way when you share it.**

## 1. Can one Gmail serve several sites?

Yes. Make **a separate app password for each site** in the same Gmail account.

| | One app password everywhere | One app password per site |
|-|-|-|
| Works | Yes | Yes |
| One site is hacked | Every site must be changed | Delete only that one |
| You can see which site is which | No | Yes, by its name |

- All sites share one daily limit. For a normal Gmail account it is about 500 emails a day ([Google](https://support.google.com/mail/answer/22839)).
- Everybody sees the same sender address. Only the sender name differs per site.
- For a client's site, use the client's own email account, not yours. An app password gives access to the whole mailbox.
- For newsletters or many customers, use an email service with your own domain (Amazon SES, Brevo, Resend, Postmark). Only the settings in step 3 change.

## 2. Make the app password

1. Sign in to the Gmail account that will send.
2. Turn on 2-Step Verification: <https://myaccount.google.com/security>
3. Open <https://myaccount.google.com/apppasswords>
4. Type the name of the site, press **Create**, copy the 16 letters.
5. Put them straight into the server settings (step 3). No screenshot, no chat, no email.

Changing the Google password of the account deletes its app passwords. Make new ones then.

## 3. Settings on the server

Put these in `.env` on the server, or under "Environment variables" at your hosting. Add `.env` to `.gitignore`.

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=YOUR_GMAIL_ADDRESS
SMTP_PASSWORD=YOUR_APP_PASSWORD_WITHOUT_SPACES
EMAIL_FROM=YOUR_GMAIL_ADDRESS
EMAIL_FROM_NAME=YOUR_SITE_NAME
EMAIL_REPLY_TO=YOUR_GMAIL_ADDRESS
ADMIN_EMAILS=FIRST_ADDRESS,SECOND_ADDRESS
```

`EMAIL_FROM` must be the same Gmail address, or an alias confirmed in that account.

A site with only HTML and no server cannot send email itself. The password would be visible to every visitor. Use a small server function or a form service.

## 4. Code

Pick the one that matches the site. All of them read the settings from step 3.

### Python (nothing to install)

```python
import os
import smtplib
import ssl
from email.message import EmailMessage
from email.utils import formataddr


def send_email(to: str, subject: str, text: str, reply_to: str = "") -> None:
    message = EmailMessage()
    message["Subject"] = " ".join(subject.split())[:150]
    message["From"] = formataddr((os.environ["EMAIL_FROM_NAME"], os.environ["EMAIL_FROM"]))
    message["To"] = to
    message["Reply-To"] = reply_to or os.environ["EMAIL_REPLY_TO"]
    message.set_content(text)
    with smtplib.SMTP(os.environ["SMTP_HOST"], int(os.environ["SMTP_PORT"]), timeout=15) as server:
        server.starttls(context=ssl.create_default_context())
        server.login(os.environ["SMTP_USERNAME"], os.environ["SMTP_PASSWORD"])
        server.send_message(message)
```

The `.env` file must be loaded first, for example by your framework or with `python-dotenv`.

### Node.js or Next.js (`npm install nodemailer`)

```js
// lib/email.js: use it only on the server, never in a browser component
import nodemailer from "nodemailer";

const env = process.env;
const transport = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: Number(env.SMTP_PORT),
  secure: false, // port 587 starts plain and then switches to TLS
  requireTLS: true,
  auth: { user: env.SMTP_USERNAME, pass: env.SMTP_PASSWORD },
});

export function sendEmail({ to, subject, text, replyTo }) {
  return transport.sendMail({
    from: { name: env.EMAIL_FROM_NAME, address: env.EMAIL_FROM },
    replyTo: replyTo || env.EMAIL_REPLY_TO,
    to,
    subject,
    text,
  });
}
```

In Next.js never start these names with `NEXT_PUBLIC_`. That would publish them.

### PHP (`composer require phpmailer/phpmailer`)

```php
<?php
use PHPMailer\PHPMailer\PHPMailer;

require __DIR__ . '/vendor/autoload.php';

function send_email(string $to, string $subject, string $text, string $replyTo = ''): void
{
    $mail = new PHPMailer(true);
    $mail->isSMTP();
    $mail->CharSet = 'UTF-8';
    $mail->Host = getenv('SMTP_HOST');
    $mail->Port = (int) getenv('SMTP_PORT');
    $mail->SMTPAuth = true;
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Username = getenv('SMTP_USERNAME');
    $mail->Password = getenv('SMTP_PASSWORD');
    $mail->setFrom(getenv('EMAIL_FROM'), getenv('EMAIL_FROM_NAME'));
    $mail->addReplyTo($replyTo ?: getenv('EMAIL_REPLY_TO'));
    $mail->addAddress($to);
    $mail->Subject = $subject;
    $mail->Body = $text;
    $mail->send();
}
```

PHP does not read `.env` by itself. Set the values at the hosting, or load them with `vlucas/phpdotenv`.

### WordPress (no code)

Install an SMTP plugin, for example WP Mail SMTP, choose "Other SMTP" and enter: host `smtp.gmail.com`, port `587`, encryption `TLS`, the Gmail address and the app password. Then use the plugin's test email.

## 5. Rules that keep it safe

- The password is only on the server. Never in the browser code, GitHub, a chat or a log.
- A contact form always sends to **your** address. Put the visitor's address in Reply-To only. A form that lets the visitor choose the receiver will be used for spam.
- Limit the form: for example 5 messages an hour from one internet address, plus a hidden field that only robots fill in.
- Answer the visitor first, send the email in the background, and log a failure without its text or links.
- Password reset links: random, valid once, about 30 minutes. Always show the same answer, also when the address has no account.

## 6. Check it

1. Send one test email to yourself and one to another address.
2. Look in the inbox and in the spam folder.
3. Press Reply and look at the address.
4. Enter a wrong password on purpose. The site must keep working and only log the error.

| Error | Reason |
|-|-|
| `535` or "Username and Password not accepted" | Normal password used, app password deleted, or made in another account |
| Timeout | The hosting blocks port 587. Try port 465 with SSL: `SMTP_SSL` in Python, `secure: true` in Node, `ENCRYPTION_SMTPS` in PHP |
| Works on your computer, not live | The settings are missing at the hosting, or the site was not restarted |
| Lands in spam | New sender, many links, or many emails at once. Your own domain with SPF, DKIM and DMARC helps |

## 7. Text to paste into an AI coding tool

```text
Add email sending to this project with Gmail SMTP.
- First look at the existing email code and reuse it. Do not break login, database or tests.
- Read SMTP_HOST, SMTP_PORT, SMTP_USERNAME, SMTP_PASSWORD, EMAIL_FROM, EMAIL_FROM_NAME,
  EMAIL_REPLY_TO and ADMIN_EMAILS from server environment variables. Never hardcode them,
  never expose them to the browser, never print them.
- Add empty names to .env.example and make sure .env is in .gitignore.
- One reusable send function with TLS, a timeout and error handling.
- Emails: contact form to ADMIN_EMAILS with the visitor in Reply-To, welcome, password reset,
  notice to the admins about a new customer. Use only the ones this site needs.
- Send in the background. Log kind, masked address and result, never the text or links.
- Rate limit every public form.
- A test email button only for a signed-in admin, sent only to that admin's own address.
- I will type the app password into .env myself. Do not ask me to paste it here.
- Test with a local fake mail server and show me the result.
```
