# 19. Google आणि Microsoft Ads

**थोडक्यात:** पैसे कुठे वाया जातात, कोणत्या search मधून leads येतात, आणि काय बदलायचे.

**Status:** New. **Rights:** `ads.read`, `ads.write` *(new)*; a budget increase also needs the owner's approval.

## Screens

`/tools/google-ads` spend, leads, cost per lead; `/campaigns`; `/search-terms`; `/recommendations`; `/changes`. Microsoft Ads uses the same screens.

## Phase 1: read only

1. The customer connects through Google's consent page and picks accounts.
2. Every day load campaigns, ad groups, keywords, search terms, conversions. Load the last 30 days again, because conversions arrive late.
3. Checks:

| Check | Example advice |
|-|-|
| Search terms with cost and no lead | Add as negative keyword |
| Conversion tracking missing or double | Repair first, before any other advice |
| Budget ends early on a good campaign | Move budget from a weak one |
| Ads refused | Reason and a new text |
| Landing page slow or broken | Open in SEO audit |
| Search partners, wrong place or language | Change setting |
| Spend far above normal | Alert now |

Give advice only with enough data, and show the numbers behind it.

## Phase 2: changes with approval

Negative keywords, pause, budget, texts. New campaigns start paused. Each change shows before, after, reason and expected cost per day. Hard limits per client: highest daily budget and highest change in one step. Undo restores the old value; money already spent does not return.

## Connections

Google Ads API for data. The [Google Ads MCP server](https://developers.google.com/google-ads/api/docs/developer-toolkit/mcp-server) can now also make some changes with a propose and confirm step; useful for the assistant. Access levels limit daily operations: Explorer 2,880, Basic 15,000. Microsoft: apply for API access separately. Do it after Google, since Bing's share in India is about 1%.

## Data

`ad_accounts`, `ad_entities`, `metric_daily`, `search_terms_daily`, `ad_recommendations`, `ad_changes`.

## API

`GET /ads/accounts`, `GET /ads/campaigns`, `GET /ads/search-terms`, `GET /ads/recommendations`, `POST /ads/changes`, `POST /ads/changes/{id}/approve|undo`.

## Done when

- [ ] Spend equals Google's screen to the rupee for 30 days.
- [ ] No request without approval can change an account.
- [ ] A budget above the client's limit is refused by the server.
- [ ] An expired connection shows a clear message and the last data.

## Tool details

From the saved tools: [06-research](../tools/06-research.md).
