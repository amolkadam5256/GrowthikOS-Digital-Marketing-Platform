# 17. Content studio

**थोडक्यात:** Caption, blog, ad copy, image आणि video, सर्व client च्या brand प्रमाणे आणि मराठीसह अनेक भाषांत.

**Status:** New. **Rights:** `content.read`, `content.write` *(new)*.

## Screens

`/tools/content` ideas and drafts, `/write`, `/images`, `/video`, `/brand` (logo, colors, tone, banned words), `/library` with search and rights.

## What it makes

| Kind | Details |
|-|-|
| Caption | Per network: length, hashtags, call to action, three versions |
| Ad copy | Google headlines up to 30 and descriptions up to 90 letters, Meta texts |
| Blog | Keyword, outline, draft, sources, internal links |
| Email, WhatsApp | Subject, text, template with variables |
| Image | Post, story, banner; exact sizes; own logo placed by code, not drawn by AI |
| Video | Script, scenes, subtitles, voice; short clips from a long video |
| Calendar | A month of ideas from festivals, offers and past results |

## Flow

`Brief → brand kit → 3 versions → person edits → checks → approval → library → social, ad, page or email`

## Checks before approval

Spelling, length, brand words, unproven claims ("No. 1", "100%"), health and finance claims, invented reviews, text readable on the picture, same text used before.

## Rules for pictures

No real person's face changed or invented. No logos of others. Save source, license and prompt with each file. Mark AI pictures where the network asks for it.

## AI and cost

- One service class for all providers, so a model can be changed without changing screens.
- Text: Claude is the suggested first choice. Images and video: choose after a test with 20 real briefs. No image provider is decided.
- Show the credits before making images and video. A failed job costs the customer nothing.
- Customer data is not used to train models. Choose provider settings that say so.

## Data

`content_items`, `content_versions`, `media_files(source, license, prompt)`, `prompts`, existing `credit_entries`.

## API

`POST /content/generate`, `GET /content/jobs/{id}`, `GET|POST /content/items`, `POST /content/items/{id}/approve`, `POST /media`.

## Done when

- [ ] A Marathi writer finds 20 of 20 test captions natural, or we say which are not.
- [ ] The brand's banned words never appear.
- [ ] Two clicks at once cannot spend more credits than are left.

## Tool details

From the saved tools: [02-writing-and-brand](../tools/02-writing-and-brand.md), [03-design-and-images](../tools/03-design-and-images.md), [04-video-and-audio](../tools/04-video-and-audio.md).
