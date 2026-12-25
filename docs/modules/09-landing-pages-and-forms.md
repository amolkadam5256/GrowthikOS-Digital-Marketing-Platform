# 09. Landing pages आणि forms

**थोडक्यात:** Ad साठी जलद page आणि lead form. Lead थेट CRM मध्ये.

**Status:** New. **Rights:** `campaigns.write`; publish *(new: `pages.publish`)*.

## Screens

`/tools/pages` list and results, `/tools/pages/[id]` block editor with phone and computer view, `/tools/pages/templates` by industry, `/tools/forms`, `/tools/pages/domains`, link-in-bio page.

## Logic

1. Blocks only: heading, image, form, WhatsApp button, reviews, price, map, questions. No free JavaScript, so a page cannot steal data.
2. Publish makes a static copy on a CDN. Draft and live are separate. Every version can be restored.
3. Check before publishing: title, description, alt text, form works, consent text, phone width.
4. Form protection: rate limit, hidden field, optional captcha, confirm phone by code for expensive leads.
5. A form answer first saves the lead, then sends messages. A failed message never loses a lead.
6. A/B test: split by visitor, name a winner only after enough visits.
7. AI makes a first draft from the brand kit and offer. It must not invent reviews or numbers.

## Data

`pages`, `page_versions`, `page_domains`, `forms`, `form_submissions`, `page_visits_daily`.

## API

`GET|POST /pages`, `POST /pages/{id}/publish|rollback`, `POST /public/forms/{key}`.

## Speed and limits

Main part visible within 2.5 seconds on a phone. Counted: pages, domains, visits.

## Done when

- [ ] 100 answers in one minute give 100 leads.
- [ ] Text with `<script>` is shown as text.
- [ ] An own domain gets HTTPS by itself.

## Tool details

From the saved tools: [05-social-growth](../tools/05-social-growth.md).
