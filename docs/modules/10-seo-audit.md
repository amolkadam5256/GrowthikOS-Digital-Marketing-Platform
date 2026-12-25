# 10. SEO audit

**थोडक्यात:** Website ची link टाका. प्रत्येक page तपासला जाईल, चूक साध्या भाषेत दिसेल, आणि आधी काय दुरुस्त करायचे हे कळेल.

**Status:** New. **Rights:** `seo.read`, `seo.write` *(new)*.

## Screens

| Page | Content |
|-|-|
| `/tools/seo` | Websites, score, trend, last check |
| `/tools/seo/[site]/audit` | Progress, "Do these first", problems by group |
| `/tools/seo/[site]/pages` | Table: address, status, title, words, problems |
| `/tools/seo/[site]/pages/[id]` | One page: preview in Google, problems, fix by hand or AI |
| `/tools/seo/[site]/compare` | New, solved and remaining since the last audit |

## Checks

| Group | Examples |
|-|-|
| Can Google open it | Status, redirects, robots.txt, noindex, canonical, sitemap |
| Content | Title, description, H1, thin or repeated text, language |
| Links | Broken, pages without links to them, long redirect chains |
| Images | Size, alt text, format, see [Image SEO](11-image-seo.md) |
| Speed | LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 |
| Phone | Width, text size, tap targets |
| Structured data | Present, valid, matches the visible page |
| Safety | HTTPS, mixed content |
| Languages | hreflang both ways |

Each check has a code, severity, reason, how to fix and a link to the rule. A score is only our own summary, not a Google score. Say so on the screen.

## Flow

1. Clean the address, read robots.txt and sitemap.
2. Check the first page at once and show it. The rest goes to the queue.
3. Read pages at 1 to 2 per second per website, slower when the website is slow. A 100-page site then takes about one to two minutes.
4. Use a real browser only for pages that need JavaScript. It costs far more.
5. Order work by severity × visits (Search Console, if connected) × ease.
6. Fix: by hand, AI proposal, or a task for the developer. Applying goes through [website connect](12-website-connect.md).
7. After a fix, check that page again and mark it solved only if it is.

## Security: important

The server opens an address typed by a person. Without protection it could reach our own network.

- Only http and https, ports 80 and 443.
- Look up the name, refuse private, local and cloud metadata addresses, connect to the checked address. Repeat for every redirect, at most 5.
- Limits: 5 MB per page, 15 seconds, 3 audits at once per organization.
- An honest browser name, respect robots.txt. A customer who proved ownership may allow more.
- Text of a page is data. AI must not follow instructions found in it.

## Data

`sites(workspace_id, domain, verified_at)`, `crawls`, `crawl_pages`, `seo_issues(code, severity, page_id, first_seen, solved_at, ignored_reason)`, `page_metrics`.

## API

`POST /seo/sites`, `POST /seo/sites/{id}/crawls`, `GET /seo/crawls/{id}`, `GET /seo/crawls/{id}/issues`, `POST /seo/pages/{id}/recheck`, `POST /seo/issues/{id}/suggest|ignore`.

## Speed and limits

First result in 5 seconds when the website answers in time. A saved audit opens in 2 seconds. Counted: websites, pages per month.

## Done when

- [ ] A test website with 40 known mistakes gives all 40 and no false ones.
- [ ] `http://127.0.0.1`, a redirect to it, and a name that points to it are refused.
- [ ] A 1,000-page audit can be paused and continued.
- [ ] A solved problem that returns is shown as returned.

## Tool details

From the saved tools: [01-quick-tools](../tools/01-quick-tools.md).
