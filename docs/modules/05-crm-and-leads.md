# 05. CRM आणि leads

**थोडक्यात:** प्रत्येक lead कुठून आला, कोणाकडे आहे, पुढे काय करायचे आणि विक्री झाली का, हे सर्व.

**Status:** Partly: contacts for WhatsApp and email exist, separately. A pipeline with six fixed stages and an own task list are under `/tools/whatsapp/pipeline` and `/tasks`. **Rights:** `contacts.read`, `contacts.write`.

## Screens

| Page | Content |
|-|-|
| `/tools/crm` | New today, not contacted, follow-ups due, won this month |
| `/tools/crm/leads` | Table, filters, saved views, bulk assign, import, export |
| `/tools/crm/pipeline` | Board, drag a deal to the next stage, total per stage |
| `/tools/crm/contacts/[id]` | Details, timeline of messages, calls, pages and ads, tasks, notes |
| `/tools/crm/settings` | Stages, sources, lost reasons, own fields, assignment rules |

## Lead flow

`New → Contacted → Qualified → Proposal → Won | Lost`

1. **Arrives** from a form, Meta lead form, WhatsApp, import, API or by hand.
2. **Duplicate check** on phone (+91 form) and email. Same person: add to the timeline, do not make a second one.
3. **Source** is saved once: first touch and last touch, campaign, ad, page, UTM.
4. **Assign** by rule: in turn, by city, product or language. Skip people on leave.
5. **Speed:** alert after 5 minutes without contact, manager after 30. The team can change both.
6. **Score:** fixed, visible points, for example asked for price +20, no answer in 14 days −15. AI may suggest, never decide alone.
7. **Lost** needs a reason. **Won** needs an amount.

## Data

`contacts` (one shared table, WhatsApp and email contacts move into it), `companies`, `deals`, `pipelines`, `stages`, `deal_stage_history`, `activities`, `lead_sources`, `consents(contact_id, channel, purpose, text_version, given_at, withdrawn_at)`, `custom_fields`.

## API

`GET|POST|PATCH /crm/leads`, `POST /crm/leads/import`, `POST /crm/leads/merge`, `PATCH /crm/deals/{id}/stage`, `GET /crm/contacts/{id}/timeline`, `POST /public/leads/{form_key}`.

## Safety

Consent per channel with its exact text. Export needs its own right *(new: `contacts.export`)* and is logged. Deleting a person removes their messages and files as well. Import shows a preview and can be undone for 24 hours.

## Speed and limits

100,000 contacts, first page in 1 second, search in 500 ms. Counted: contacts, own fields, imports per month.

## Done when

- [ ] The same phone in three formats gives one contact.
- [ ] Two leads at once are assigned to two different people.
- [ ] Moving WhatsApp and email contacts loses none and can be rolled back.
- [ ] A won deal shows the ad that brought it.

## Tool details

From the saved tools: [07-leads-booking-giveaways](../tools/07-leads-booking-giveaways.md).

Finding companies: [10-scrapers-and-leads](../tools/10-scrapers-and-leads.md).
