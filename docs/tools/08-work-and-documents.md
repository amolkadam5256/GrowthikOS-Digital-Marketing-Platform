# काम, documents आणि client portal

**थोडक्यात:** प्रत्येक कामाची step-by-step पद्धत (SOP), proposal आणि reports आपोआप, आणि client साठी स्वतःची जागा.

## 1. Tasks with SOP

**From** [ClickMinded](https://www.clickminded.com/) (150+ step-by-step guides, AI help on each step), [Trello](https://trello.com/), [Taskade](https://www.taskade.com/).

- `sop_templates(title, steps_json, minutes, module, version)`: each step has text, checkbox, picture and a button that opens the right page in GrowthikOS.
- First 12 of our own: new client, SEO audit, image fix, GA4 check, Meta campaign, Google campaign, WhatsApp template, monthly report, content month, landing page, review requests, handover.
- Write them from Growthik's own work. Do not copy others' guides.
- Measure the real time per SOP. This gives honest numbers for "1 day → 20 minutes".
- Trello: import a board from its JSON file, show a preview, keep names and dates.
- No general app builder as in Taskade or Softr. It would be a second product.

Everything else is in [module 23](../modules/23-projects-and-approvals.md).

## 2. Proposals, presentations and letters

**From** Gamma and [Template.net](https://www.template.net/).

1. Choose: proposal, quote, monthly report, strategy, agreement draft, letter.
2. Client data, prices from the price list, results from reports come in by themselves.
3. AI writes the connecting text. Prices, tax and dates come only from data.
4. PDF with WeasyPrint, which the project already has. Later PPTX.
5. Client link: opened, accepted with name and time, or change wanted. Accepted quote → invoice in [module 24](../modules/24-billing-and-invoices.md).

Gamma has an [API](https://developers.gamma.app/get-started/access-and-pricing) that uses the credits of the connected account. Offer it as a choice for customers who have Gamma. An agreement carries the note "have it checked by a lawyer". An acceptance click is not the same as a legal e-signature.

## 3. Reports in other places

- Google Sheets: export with the customer's consent, one sheet per table, updated daily.
- Data Studio (Looker Studio): the first version reads that Google Sheet. An own connector only when customers ask.
- CSV import and export for contacts, leads and tasks with a preview.

## 4. Client portal

**From** [Softr](https://www.softr.io/), which stresses that one client must not see another's data.

**Page:** `/portal`: results, things to approve, files, invoices, messages, meeting. Role Client from [module 02](../modules/02-team-and-clients.md). The agency's logo and, in higher plans, its own domain. Tests try every address of another client and expect 404.

## 5. Links only

Visily, Whimsical and draw.io for drawings; Zoom Whiteboard. Files can be added to a task.

## Done when

- [ ] A new client gets project, tasks and brand kit in 5 minutes.
- [ ] A proposal with 10 lines and GST is correct to the paisa.
- [ ] Marathi PDF shows all letters correctly.
- [ ] A Trello board with 200 cards imports without loss of titles, lists and dates.
