# GrowthikOS: what works, what is missing, what comes next

Last checked: 25 December 2026.

Plans for every module, competitors and connections: [README.md](README.md). This file says what works today.

## Works, with tests

- Sign-up with email or Indian mobile number, login, password reset, email confirmation, invitations.
- Two-step login, new-device alerts, place of a login (shared by the person), logins of the team: [module 01](modules/01-login-and-security.md).
- Seats: a plan's number of people is enforced, pending invitations included.
- Devices: a second device is refused when the plan allows one. A copied cookie or link does not work in another browser.
- Organizations, workspaces, roles with chosen rights, ownership transfer.
- Growthik admin: customers, organizations, suspend and restore, sub-admins with chosen rights, activity log.
- Plans, a 14-day trial once per organization and per person, invoices, coupons.
- Profile and company details, with 100 credits when complete.
- Public website: 15 products, 11 industries, AI agents, integrations, pricing, demo request and trial sign-up, in 12 languages. The demos on it use sample data. The demo form opens WhatsApp or an email with the request filled in; nothing is stored on our side.
- Contacts, campaigns and templates for WhatsApp and email are stored. Bulk email is not sent yet.
- WhatsApp groups, quick replies, keywords with a test box, sales pipeline, own task list, contact import and export (CSV), campaign report. A "Start here" screen ticks the setup steps by itself. Keywords answer by themselves once a WhatsApp number is connected.
- WhatsApp overview with real numbers of both channels: totals, today, this month, 14 days, campaigns by status, latest campaigns and activity.
- Log of account emails for Growthik super admins: kind, masked address, accepted or failed. Kept 90 days, never the text or link.

## Built, but needs keys and a real test

| What | Needs | Where |
|-|-|-|
| Account emails: confirm, welcome, new password, invitation, new device, notices to the owners | An app password of the Growthik Gmail account. Later an email service with our own domain | `venv/bin/python -m scripts.setup_email` in `backend/` |
| Place of a login guessed from the internet address | An IP city file, package `maxminddb` | `GEOIP_DATABASE` |
| Google, Microsoft, Facebook, GitHub login | An app at each provider | `*_CLIENT_ID`, `*_CLIENT_SECRET`, `API_PUBLIC_URL` |
| Razorpay on the server | Razorpay account | `RAZORPAY_*` |
| WhatsApp: connect a number, inbox, templates, broadcasts now or later, keyword answers, STOP and START | Your Meta app, App Review, a public HTTPS address. Tested only against a stand-in for Meta | `META_APP_ID`, `META_APP_SECRET`, `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_CONFIG_ID`: [steps](07-whatsapp-connection.md) |

## Not built yet, in the suggested order

A newer proposal puts SEO first, because it needs no approval from Google or Meta: [05-build-plan.md](05-build-plan.md). Until the owner decides, both are proposals.

1. **Razorpay checkout screen.** Without it nobody can pay online.
2. **Leads and CRM.** A simple pipeline exists inside WhatsApp. Missing: sources (website form, Meta lead forms, WhatsApp), assigning, own stages. Consent and duplicates handled from the start.
3. **Connections for ads and analytics.** Read-only first: Meta Ads, Google Ads, GA4, Search Console. One daily table per source, so screens never wait for Google or Meta.
4. **AI assistant.** Answers "how did we do today?" from the tables of step 3. It may only read what the person asking may read. Changes to ads always ask for approval. AI credits limit the cost.
5. **Sending.** WhatsApp is built (see above). Missing: bulk email, with consent, unsubscribe and plan limits, through a queue.
6. **SEO tools.** Site audit first, then rankings, then AEO and GEO checks.
7. **CMS and LMS.** Large products of their own. Start only when customers ask.
8. **Codes by SMS.** Two-step login with an authenticator app works.
9. **iOS and Android apps.**

The website shows the state of every connection from `frontend/lib/integrations.ts` and of every product from `status` in `frontend/lib/products-data.ts`. Change them in the same commit that makes the thing work.

Screens that still show sample data are listed in `frontend/components/dashboard/SampleDataNotice.tsx`.

## Before going live

- Choose hosting: Next.js, Python, Postgres and Redis are needed. Put the website on `os.growthikmedia.com` and the API on a subdomain of `growthikmedia.com`, or the login cookie will not travel.
- Limits against password guessing are kept in the memory of each server process. With more than one process, move them to Redis.
- Set `TRUSTED_PROXY_COUNT` to the real number of proxies.
- Old passwords are visible in the public Git history. Use new ones everywhere.
- Set up database backups and try restoring one.
- Have an outside person test the security.

## Competitors

Prices as shown in public pages or articles in December 2026. Check again before using them in sales.

| Product | What stands out | Price | What we take from it |
|-|-|-|-|
| [HighLevel](https://www.gohighlevel.com/pricing) | CRM, funnels, calendars, automation, one sub-account per client, white label | From $97 a month ([article](https://basecloudglobal.com/gohighlevel-pricing/)) | One workspace per client, 14-day trial |
| [AiSensy](https://aisensy.com/pricing) | WhatsApp campaigns, shared inbox, AI agent as an extra | From ₹1,500 a month plus message fees; extra person ₹750 | Show WhatsApp fees separately, sell extra seats |
| [Zoho Marketing Plus](https://www.zoho.com/marketingplus/pricing.html) | Email, social, events, budgets and analytics together | From $25 a month paid yearly; extra marketer $10 | Budget next to results, price per extra person |
| [HubSpot Marketing Hub](https://www.hubspot.com/pricing/marketing) | CRM at the center, seats | Professional from $800 a month, 3 seats, plus $3,000 setup | Clear seats; our space is far below this price |

Our place: ads, SEO, WhatsApp and leads in one screen, in rupees, for small Indian businesses and agencies, with numbers explained in plain words.

## Official connections

- [Google Ads MCP server](https://developers.google.com/google-ads/api/docs/developer-toolkit/mcp-server): official. Reads data and, since a later version, makes some changes with a propose and confirm step. Articles say access has belonged to the Google Cloud project, not a developer token, since September 2026. Confirm in Google's documents.
- [Meta Ads MCP server](https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-overview): official.
- GA4 and Search Console: use Google's own APIs with the customer's consent.

MCP servers suit the assistant. The dashboards need the plain APIs and stored data, which is faster and cheaper.
Customers connect their own accounts through the provider's consent page. We never ask for their passwords.
Do not use unofficial servers: they would see customers' ad accounts.

## Illustrations

| Source | License | Good for |
|-|-|-|
| [unDraw](https://undraw.co/license) | Free, commercial use, no credit. Not for training AI, not to be offered as a picture library in the product | First choice: every picture can take our red |
| [Open Peeps](https://www.openpeeps.com/) | CC0 | People, hand-drawn |
| Humaaans, Open Doodles | CC0, according to [an overview](https://allsvgicons.com/blog/free-cc0-illustrations-commercial-use/) | People |
| Pixabay | Read its license for each picture | Photos |
| Pinterest | Ideas only. The pictures belong to others | Style |

Rule: unDraw only, in the colors of the screen it is on, saved as SVG in `frontend/public/illustrations`. First places: empty screens, login, 404, the setup guide. None have been added yet.

## Mobile apps

The backend is ready for apps: everything goes through the API. Two routes:

- **Capacitor** puts the current website in an app. Quick, but the pages are rendered by a server today, so the app needs the internet, and Apple may refuse a plain website in an app.
- **React Native (Expo)** reuses the API, types and logic. The screens are written again. Better for daily use.

Suggestion: first make the website installable on phones, then build the apps with Expo once leads and reports work. Apps also need their own way to keep the login, because they do not use browser cookies.
