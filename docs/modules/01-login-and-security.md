# 01. Login आणि security

**थोडक्यात:** कोण login आहे, कुठून, कोणत्या device वर, आणि कोणी चुकीचा password वापरून पाहत आहे का, हे सर्व एका page वर. Password शिवाय Google, Facebook, GitHub आणि Microsoft ने login.

**Status:** Built. Waiting for keys and an IP city file (see the end). **Rights:** own account: everyone; organization view: `audit.read`; force logout of a member: `team.manage`.

## What works

| Part | State |
|-|-|
| Google, Microsoft, Facebook, GitHub login | Code is ready (`social.py`). Needs an app and keys at each provider |
| Active logins, device limit, end one or all others | Works |
| Two-step login with an authenticator app, ten recovery codes | Works, for password and social login |
| Place of a login, shared by the person | Works for 169 towns in India |
| Place of a login, guessed from the internet address | Code is ready. Needs the package `maxminddb` and a city file (`GEOIP_DATABASE`) |
| New device: mark, alert and email with "This was not me" | Works. The email needs SMTP |
| Wrong passwords: pause per account, and per address that tries many accounts | Works |
| Owner sees members' logins and can sign a member out | Works |

## What is not built

- Alarm for two far places within an impossible time. It needs the IP city file first, and mobile networks give many false alarms.
- QR code for the authenticator app. The key is typed by hand, or opened directly on the phone.
- Two-step login is a choice, not yet a duty for owners and Growthik staff.
- One view of the logins of all customers for Growthik staff.

## Location: what is really possible

"तळेरानवाडी, पुणे" असे नेमके ठिकाण फक्त IP वरून मिळत नाही. मोबाईल network वर तर दुसरे शहर दिसू शकते. MaxMind स्वतः शहर पातळीची अचूकता [साधारण 20 ते 75%](https://www.maxmind.com/en/geoip/ip-geolocation-accuracy) सांगते.

| Level | Source | Shown as | Consent |
|-|-|-|-|
| Guess | IP city file on our server | "Pune, Maharashtra, India · guess from the internet connection" | Privacy notice |
| Shared | Browser, after "Share my place" and Allow | "Pune, Maharashtra, India · shared from the device, within about 2 km" | Asked every time, can be removed |

Rules: refusing never blocks a login. The position itself is never saved, only the nearest known town. A place more than 75 km from every known town is not saved. A guess is never shown as a fact. Places are deleted after 180 days. The town list is `backend/app/data/indian_cities.csv` (GeoNames, CC BY 4.0).

## Screens

- `/login`: password, then the code when two-step login is on, then the choice to sign out another device when the plan's limit is reached.
- `/dashboard/security`: devices, place, alerts ("It was me" / "This was not me"), password, two-step login, latest sign-ins.
- `/dashboard/security/team`: each member, active logins, devices used of allowed, last place, wrong tries in 7 days, two-step on or off. Five filters.
- `/not-me`: opened from the email. Signs out every device, stops the password and mails a link for a new one.
- `/dashboard/audit-logs`: who did what and when.

## Logic

1. The login itself never waits for a place and never fails because of one.
2. A device is known by a random httpOnly cookie. The database keeps only its hash.
3. A new device raises an alert and an email. A new state is only a note, because mobile networks change it often.
4. A wrong password shows count, time, place and browser. **What was typed is never stored or shown.**
5. An unknown account name gets the same answer as a wrong password.
6. An address that tries more than 30 accounts in 15 minutes is stopped for a while. Many people share one mobile address, so the number is not lower.
7. Social login joins an existing account only when the provider confirms the email.
8. A code works once. Five wrong codes stop the account's codes for 15 minutes. The secret is stored encrypted.
9. A login that is opened with another browser or system is closed ("copied login").

## Data

`user_sessions` (with `location`, `region`, `location_source`, `accuracy_km`, `is_new_device`, `is_new_place`), `known_devices`, `security_events`, `audit_logs`, `social_accounts`, `mfa_setups`, `recovery_codes`. Migration `login_001`.

## API

`GET /security/sessions`, `GET /security/logins`, `POST` and `DELETE /security/location`, `POST /security/not-me`, `GET /security/team-sessions`, `POST /security/team/{user_id}/sign-out`, `POST /auth/mfa/setup|confirm|disable|recovery-codes`.

## Browser and cookies

Login stays in httpOnly, Secure, SameSite cookies. Private pages use `no-store`. Logout clears cookies and client data. Nothing about the login in localStorage.

## Languages

The security screens and emails follow the language chosen by the person. A place name from a provider is shown as received.

## Done when

- [ ] Google login works with a real account, and a wrong `state` is refused.
- [ ] A new device sends a real email (SMTP needed). The alert on the screen works.
- [x] A person of another organization gets 404 for the team page.
- [x] Refusing location still lets the person in.
- [x] Tests that try to break this are in `test_logins.py` and `test_security.py`.

## Needs from you

OAuth apps at Google, Meta, GitHub and Microsoft, `API_PUBLIC_URL`, SMTP, and one IP city file (for example GeoLite2 City from MaxMind, free account).
