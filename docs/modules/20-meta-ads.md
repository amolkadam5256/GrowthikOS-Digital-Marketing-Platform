# 20. Meta Ads

**थोडक्यात:** Facebook आणि Instagram ads चा खर्च, leads आणि creatives. Lead form मधील lead लगेच CRM मध्ये.

**Status:** New. **Rights:** `ads.read`, `ads.write` *(new)*.

## Screens

`/tools/meta-ads` overview, `/campaigns`, `/creatives` pictures with results, `/leads`, `/tracking`, `/changes`.

## Logic

1. Connect with Meta's consent page, choose business, ad account and page. Ask for reading rights first.
2. Load data daily per campaign, ad set and ad. Large reports use Meta's background reports.
3. **Leads first:** a webhook brings each lead to the [CRM](05-crm-and-leads.md) in seconds. A check every hour fetches missed ones.
4. Tired creative: frequency rises while click rate falls, compared with its own first week.
5. Compare pictures only with similar spend and audience.
6. Cost per real sale: Meta spend with won deals in our CRM.
7. Send "qualified" and "won" back to Meta through the Conversions API, only with consent and hashed data. This helps Meta find better leads.
8. Housing, jobs, credit, politics: Meta has special rules. Stop and ask.
9. Changes: new things start paused, approval, limits and undo as in [Google Ads](19-google-and-microsoft-ads.md).

## Connections

Marketing API, lead webhooks, Conversions API. The [Meta Ads MCP server](https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-overview) covers reports, creating ads, catalogs, tests and activity logs; useful for the assistant.

## Data

Shared with module 19: `ad_accounts`, `ad_entities`, `metric_daily`, `ad_changes`. New: `ad_creatives`, `meta_lead_forms`, `webhook_events`.

## API

`POST /meta/webhook`, `GET /ads/creatives`, `GET /meta/lead-forms`, `POST /meta/lead-forms/{id}/map`.

## Done when

- [ ] A test lead from Meta's tool is in the CRM within 10 seconds.
- [ ] The same lead by webhook and by the hourly check is one lead.
- [ ] Spend equals Ads Manager for the same dates, timezone and currency.

## Tool details

From the saved tools: [06-research](../tools/06-research.md).
