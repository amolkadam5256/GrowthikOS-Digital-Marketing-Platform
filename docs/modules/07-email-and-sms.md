# 07. Email आणि SMS

**थोडक्यात:** Newsletter, आपोआप जाणारे follow-up emails आणि नंतर SMS. Spam मध्ये जाऊ नये याची काळजी.

**Status:** Partly: lists, contacts, templates and campaigns are stored. Nothing is sent. **Rights:** `campaigns.read`, `campaigns.write`.

**Account emails** (confirm address, new password, invitation) are separate from campaigns and come from the Growthik mail account. Gmail has a daily limit and is meant for testing and the first customers. Never send campaigns through it.

## Screens

`/tools/email` overview, `/lists`, `/campaigns`, `/templates` (block editor), `/domains` (SPF, DKIM, DMARC state), `/reports`, later `/sms`.

## Logic

1. A domain must be confirmed before its first campaign.
2. Checks before sending: consent, unsubscribe link, company address, broken links, missing names, size, test email.
3. One-click unsubscribe works without login and at once.
4. Hard bounce or spam complaint: never send to that address again.
5. Stop a campaign when bounces or complaints pass a set limit and tell the owner.
6. A/B test: two subjects to a small part, the better one to the rest. Decide on clicks, because opens are not reliable.
7. Warm up a new domain: small numbers first, more each day.
8. SMS in India needs a registered sender and template (DLT). Start only after that is ready.

## Data

Existing: `email_lists`, `email_contacts`, `email_templates`, `email_campaigns`. New: `email_domains`, `email_messages`, `email_events`, `suppressions`.

## API

`POST /email/domains`, `POST /email/campaigns/{id}/test|approve|send|pause`, `POST /email/webhook`, `GET /u/{token}`.

## Limits

Counted: emails per month, domains. Checked inside the same transaction that puts messages in the queue.

## Done when

- [ ] A test account at Gmail and Outlook receives the email in the inbox.
- [ ] Unsubscribe during a running campaign stops the rest for that person.
- [ ] A campaign cannot pass the plan limit with two clicks at once.
