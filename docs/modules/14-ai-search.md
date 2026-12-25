# 14. AI search: AEO आणि GEO

**थोडक्यात:** ChatGPT, Gemini, Perplexity, Google AI मध्ये विचारल्यावर तुमचा brand येतो का, आणि येण्यासाठी काय करायचे. (शहरानुसार SEO साठी [module 15](15-local-seo.md).)

**Status:** New. **Rights:** `seo.read` *(new)*.

## Screens

- `/tools/seo/[site]/ai-search`: how often the brand is named, how often the website is a source, compared with competitors.
- `/questions`: questions tracked, answer, sources, date.
- `/readiness`: checks per page.

## Be honest with customers

- Google says no special optimization is needed for its AI answers: a page must be indexed and allowed to show a snippet, and normal SEO applies ([Google](https://developers.google.com/search/docs/appearance/ai-features)).
- So we never promise "first in ChatGPT", and we do not sell `llms.txt` as a must.
- AI answers change from one moment to the next. One answer proves nothing.

## Logic

1. The customer picks 10 to 50 real questions, for example "best dental clinic in Pune".
2. Ask each question several times through official APIs. Save answer, model, date and sources.
3. Show a share: "named in 6 of 20 answers", not a rank.
4. An API answer can differ from the app a person uses. Write this on the screen.
5. Bing Webmaster Tools shows citations in Copilot since [February 2026](https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview). We found no API for it, so allow a file upload.

## Readiness checks

Indexed, snippet allowed, AI robots allowed or blocked on purpose, clear answer near the top, questions and answers visible, real author and date, company data the same everywhere, structured data matches the page, facts with sources.

## Data

`ai_questions`, `ai_answers(engine, model, asked_at, text, named, cited)`, `ai_sources`.

## API

`POST /ai-search/questions`, `POST /ai-search/run`, `GET /ai-search/summary`.

## Limits and done when

Counted: questions × engines × runs, because each one costs money.

- [ ] The same brand in Marathi and English writing is recognized.
- [ ] A company with a similar name is not counted.
- [ ] Every percentage shows how many answers it is based on.

## Tool details

From the saved tools: [06-research](../tools/06-research.md).
