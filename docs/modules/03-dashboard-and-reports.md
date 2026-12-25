# 03. Dashboard आणि reports

**थोडक्यात:** किती खर्च केला, किती leads आले, किती विक्री झाली, हे एका screen वर. Client साठी त्यांच्या logo सह report आपोआप.

**Status:** Partly: the dashboard reads our own tables; no outside source fills them yet. **Rights:** `analytics.read`.

## Screens

- `/dashboard`: date range, client, five main numbers, chart by day, table by channel, "What changed".
- `/tools/reports`: list, templates, schedule.
- `/tools/reports/[id]`: editor with blocks: number, chart, table, text, image.
- `/r/[token]`: read-only link for a client, with an end date and optional password.

## Main numbers

| Number | Formula | Source |
|-|-|-|
| Spend | Sum of cost | Google, Meta, Microsoft Ads |
| Leads | New leads without duplicates | Our CRM |
| Cost per lead | Spend ÷ leads | Both |
| Sales | Sum of won deals | Our CRM |
| Return | Sales ÷ spend | Both |
| Visits | Sessions | GA4 |
| Organic clicks | Clicks | Search Console |

Division by zero shows "–", never 0.

## Logic

1. Numbers come from daily tables, see [speed and data](../04-speed-and-data.md).
2. Compare with the period of equal length before it. Mark a change only when there is enough data.
3. "What changed": the three largest differences with channel and campaign. AI may write the sentence, the numbers come from code.
4. Provider conversions stand beside CRM sales and are never added together.
5. A scheduled report is made at night, checked, then waits for approval or goes out, as the person chose.
6. A sent report is frozen as a snapshot. Later corrections do not change it.

## Data

`metric_daily(org_id, workspace_id, source, account_id, entity_type, entity_id, date, currency, spend, impressions, clicks, conversions, value)`, unique on source, account, entity and date. `reports`, `report_blocks`, `report_schedules`, `report_snapshots`, `report_links`.

## API

`GET /reports/summary`, `/reports/timeseries`, `/reports/channels`; `POST /reports`, `/reports/{id}/schedule`, `/reports/{id}/share`, `/reports/{id}/pdf`.

## Limits

Counted: reports per month, share links, history in months. White label only in the higher plans.

## Done when

- [ ] A saved report opens within 2 seconds with 90 days of data.
- [ ] Totals match the provider's own screen for the same dates and timezone.
- [ ] An expired or guessed share link shows nothing.
- [ ] PDF shows Marathi and Hindi letters correctly.
