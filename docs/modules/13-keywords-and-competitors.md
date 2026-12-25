# 13. Keywords, rankings आणि competitors

**थोडक्यात:** लोक काय शोधतात, आपण कितव्या नंबरवर आहोत, आणि competitors काय वेगळे करतात.

**Status:** New. **Rights:** `seo.read`, `seo.write` *(new)*.

## Screens

`/tools/seo/[site]/keywords` ideas and groups, `/rankings` position by day, city and phone or computer, `/competitors` side by side, `/backlinks` new, lost, risky, `/plan` which page should answer which keyword.

## Where data comes from

| Data | Source | Exact or estimate |
|-|-|-|
| Own clicks, views, average position | Search Console, free | Exact, from Google |
| Position in a chosen city | Paid data provider | A sample at one moment |
| Search volume | Google Ads or provider | Estimate |
| Backlinks | Paid provider | Part of the web |
| Competitor traffic | Paid provider | Estimate, always marked |

Start with Search Console only. It costs nothing and is real. Buy data when customers pay for it. Do not read Google's result pages with our own robots: it breaks Google's terms and is blocked.

## Logic

1. Quick wins: positions 5 to 15 with many views, and pages with many views but few clicks.
2. Two of our pages for the same keyword: warn and suggest one.
3. Group keywords by what the person wants: learn, compare, buy, find nearby.
4. Alert only when a position moves by 5 or more and stays for 3 days.
5. Languages: keep "डेंटिस्ट पुणे", "dentist pune" and "dentist in pune" apart, show them as one topic.
6. Competitor page: their topics that we lack, titles, structured data, speed.

## Data

`keywords`, `keyword_positions(date, city, device, position, url)`, `search_console_daily`, `competitors`, `backlinks`.

## API

`GET /seo/sites/{id}/opportunities`, `POST /seo/keywords`, `GET /seo/rankings`, `GET /seo/competitors/{id}`.

## Limits and done when

Counted: keywords, competitors, paid lookups.

- [ ] Search Console totals match Google's screen for the same dates.
- [ ] Every estimate carries the word "Estimate".
- [ ] A provider error keeps yesterday's data and shows its date.

## Tool details

From the saved tools: [06-research](../tools/06-research.md).

Connecting Google and other tools: [11-keyword-research](../tools/11-keyword-research.md).
