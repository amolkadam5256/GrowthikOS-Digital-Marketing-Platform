# 16. Web data tools

**थोडक्यात:** कोणत्याही सार्वजनिक page मधील माहिती व्यवस्थित table मध्ये. लहान पण रोज लागणारी tools.

**Status:** New. **Rights:** `seo.read` *(new)*.

## Tools

| Tool | Input | Output |
|-|-|-|
| Page reader | Link | Title, headings, text, links, structured data |
| Image downloader | Link of an own website | List with size and format, ZIP |
| Link checker | Link | Broken links, redirects |
| Table to CSV | Link | Tables as a file |
| Sitemap reader | Domain | All addresses, last change |
| Share preview | Link | View in Google, Facebook, WhatsApp |
| Structured data maker | Form | JSON-LD |
| UTM, QR, WhatsApp link | Form | Ready link |
| Image resize and format | File | WebP, AVIF, JPEG, PNG |
| Favicon maker | Logo | All sizes |
| Page watch | Link | Alert when price, title or text changes |

## Rules

1. Only public pages. No login walls, no captcha tricks, no pages that robots.txt forbids.
2. Do not collect names, phones and emails of people for messages. Under Indian privacy law and WhatsApp rules, messages need consent.
3. Pictures and text belong to their owners. Bulk download asks for confirmation of the right to use them.
4. Same address protection as in [SEO audit](10-seo-audit.md).
5. A normal request first, a real browser only when needed. An outside service such as Firecrawl is possible for hard pages; compare cost first.

## Data

`web_jobs(kind, input, state, result_file, expires_at)`, `page_watches`, `page_changes`. Results are deleted after 30 days.

## API

`POST /web-tools/{tool}`, `GET /web-tools/jobs/{id}`, `GET|POST /web-tools/watches`.

## Limits and done when

Without login: 5 uses a day per IP. Counted in plans: jobs, watched pages.

- [ ] Local and private addresses are refused in every tool.
- [ ] A page of 50 MB does not slow the server.
- [ ] A ZIP cannot contain a path outside its folder.

## Tool details

From the saved tools: [01-quick-tools](../tools/01-quick-tools.md).

Email, number and lead finder: [10-scrapers-and-leads](../tools/10-scrapers-and-leads.md).
