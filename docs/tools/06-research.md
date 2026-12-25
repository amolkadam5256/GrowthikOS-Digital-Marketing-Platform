# Research: competitors, keywords, ads

**थोडक्यात:** Competitor कोणत्या ads चालवतो, कोणते keywords वापरतो, आपल्या Google Ads मध्ये पैसे कुठे वाया जातात. अंदाज असेल तिथे "अंदाज" असे स्पष्ट लिहायचे.

## 1. Competitor ads board

**Page:** `/tools/research/ads`

| Library | Official way for India |
|-|-|
| Meta Ad Library | The website shows ads. According to several outside guides the API leaves out ordinary Indian ads. Check [Meta's page](https://developers.facebook.com/docs/graph-api/reference/ads_archive/) |
| Google Ads Transparency | A provider says there is no official API. Website only |
| [LinkedIn Ad Library](https://www.linkedin.com/ad-library/home) | Website, ads of about the last year |

What we build:

1. Add a competitor: name, website, Facebook page.
2. Buttons open the right search in each library.
3. "Save this ad": the person pastes the link, a picture and a note. AI describes offer, hook, format and call to action.
4. Board by competitor, offer and date first seen. Reminder every 2 weeks.
5. "Make our own version" sends the **idea** to the content studio, never the picture or text.

No robots that read these websites. If a customer needs it automatically, compare a legal data provider first.

## 2. Google Ads grader

**Page:** `/tools/google-ads/grader`; free as `/free-tools/google-ads-grader` with read-only access and deletion after 24 hours.

WordStream's grader looks at [wasted spend, click rate, quality score, impression share and activity](https://www.wordstream.com/google-ads-performance-grader). Its pages give different numbers of checks. Our own scoring, open for everyone to see:

| Area | Points | Example of a problem |
|-|-|-|
| Conversion tracking works | 25 | No conversion in 30 days with clicks |
| Waste in search terms | 20 | Cost without lead above 2 × target |
| Quality and click rate | 15 | Main keywords with low quality |
| Structure and negative keywords | 15 | Mixed topics, no negatives |
| Budget and lost views | 10 | Good campaign stops at noon |
| Ad texts and extras | 10 | Missing sitelinks |
| Landing page | 5 | Slow or broken |

Small accounts: "not enough data", no score. Every point opens its evidence. Say that this is our score, not Google's.

## 3. Keywords and traffic

As in [module 13](../modules/13-keywords-and-competitors.md). Order: Search Console (own, free) → Google Ads ideas → one paid provider.

- Compare providers with the same 200 Marathi, Hindi and English keywords before paying.
- [Ubersuggest](https://app.neilpatel.com/en/pricing) lists $29 to $99 a month; [Similarweb](https://www.similarweb.com/pricing) sells its API through sales. Both are for research by a person, not for copying data into our product without a contract.
- Save each answer 30 days, so the same question is not paid twice.
- ClickMinded writes that rank tracking is getting harder because Google limits it. That is an opinion; keep Search Console as the main source.

## 4. AI search

[Creaitor](https://www.creaitor.ai/) shows: buyer questions, who is named, share against competitors, sources, tone, then new content and a second measurement. Add to [module 14](../modules/14-ai-search.md):

- Correctness: is price, city and service right in the answer?
- Sources: which websites are quoted, and can we be present there honestly?
- "How did you hear about us?" with the choice "AI assistant" in our forms, saved with the lead. Cheap and often better than an estimate.

## 5. Link building helper

[Advanced Link Training](https://advancedlinktraining.com/) sorts link tactics by risk. Build a list with states Found → Written → Answered → Live → Lost for: partners, suppliers, local press, broken links, mentions without link. AI writes a first letter, a person sends it. Warn about bought links and private blog networks.

## 6. Market numbers

A small table with year, source and link for browser, search and social shares, entered by staff from StatCounter with its name. For proposals.

## Data

`competitors`, `saved_ads(library, external_url, asset_id, first_seen, note, analysis_json)`, `ads_grades(account_id, areas_json, data_from, data_to)`, `provider_cache(key, expires_at)`, `outreach_items`.

## Done when

- [ ] Grader numbers equal Google's screen for the same dates.
- [ ] A saved ad from a competitor cannot be published by mistake.
- [ ] Every estimate shows its source and the word "Estimate".
