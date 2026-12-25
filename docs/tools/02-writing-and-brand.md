# Writing आणि brand

**थोडक्यात:** Website ची link द्या. Brand चे रंग, भाषा आणि products आपोआप ओळखले जातील. त्यानंतर captions, ads, blogs आणि newsletters त्या brand सारखेच येतील.

**Learned from**

| Site | Idea worth taking |
|-|-|
| [Pomelli](https://blog.google/technology/google-labs/pomelli/) | Reads a website into a "Business DNA": tone, fonts, pictures, colors; then suggests campaigns. At launch only in English in the US, Canada, Australia and New Zealand; we did not confirm India |
| [ClickMinded](https://www.clickminded.com/) | From an address to a finished strategy with own logo, 90-day plan, weekly newsletter with sources; one post becomes a thread, slides and a short video |
| [Typegrow](https://typegrow.com/) | Hook, carousel and preview for LinkedIn |
| [Highperformr](https://tools.highperformr.ai/google-ad-primary-generator) | Small free ad text tool with a choice of tone |

Rytr and Creaitor were known as writing tools. On 25 December 2026 their pages show other products: Rytr a relationship assistant, Creaitor AI visibility. So plain AI writing alone is not enough to sell.

**Pages:** `/tools/content/brand`, `/write`, `/newsletter`, `/plan`. Works with [module 17](../modules/17-content-studio.md).

## 1. Brand kit from a website

1. Read home, about, product and contact pages (at most 10).
2. Code takes the logo, colors used most, fonts and social links. AI describes tone, audience, offers and words to avoid.
3. Every fact shows the page it came from. The person corrects and confirms.
4. Only a confirmed kit is used. Each version is kept.

Table `brand_kits(workspace_id, version, logo_asset, colors, fonts, tone, audience, offers, facts_json, banned_words, languages, confirmed_by)`.

## 2. Writing

Form: what, for whom, goal, language, length, network. Result: three versions with a different idea, not three times the same sentence.

| Task | Rules checked by code |
|-|-|
| Caption | Limit per network, at most 5 fitting hashtags |
| Hook | First line under 12 words |
| Google ad | 30 and 90 letters, no repeated words, no false urgency |
| Carousel | 6 to 8 slides, one idea each |
| Blog | Outline first, sources, internal links from the crawl |
| Email | Subject, preview line, one main button |

A claim such as "best" or a number without a source is marked in yellow and must be confirmed.

## 3. One idea, many forms

Blog → 5 LinkedIn posts, 3 captions, 1 carousel, 1 reel script, 1 newsletter part, 1 WhatsApp message. Each piece is a draft in the calendar and links to its source.

## 4. Newsletter every week

Choose topics and trusted sources → job collects new articles → AI writes short notes in own words with links → code checks that every link opens → person approves → [module 07](../modules/07-email-and-sms.md) sends. Never copy whole articles.

## 5. Strategy from an address

SEO audit, brand kit, competitors the person confirms and connected numbers → channels, 90-day plan, tasks. PDF with the agency's logo. Every advice names its reason. Without data write "assumption".

## API

`POST /brand-kits/from-website`, `PUT /brand-kits/{id}`, `POST /content/generate`, `POST /content/{id}/repurpose`, `POST /newsletters`, `POST /strategies`.

## Done when

- [ ] For 10 test websites the main color and phone are correct in 9, others are corrected by hand.
- [ ] No text goes beyond the network's limit.
- [ ] A made-up number in a draft is noticed in the test set.
- [ ] Two clients never see each other's brand kit.
