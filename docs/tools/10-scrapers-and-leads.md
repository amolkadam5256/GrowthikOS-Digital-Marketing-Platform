# Web, content, email, number आणि lead scraper

**थोडक्यात:** Link किंवा "पुणे dentist" असे टाका आणि सार्वजनिक व्यवसाय माहिती table मध्ये मिळवा. सापडलेल्या numbers वर थेट bulk WhatsApp पाठवता येणार नाही: परवानगी नसेल तर Meta number बंद करू शकते.

**Page:** `/tools/data`. **Rights:** `seo.read`, *(new)* `leads.find`.

## 1. Tools

| Tool | You give | You get | Source |
|-|-|-|-|
| Website scraper | Link or whole site | Titles, texts, links, tables | Our crawler |
| Content scraper | Link | Clean article, headings, word count, keywords | Our crawler |
| Image scraper | Link | Every picture with KB, size, format, alt text, ZIP | [Module 11](../modules/11-image-seo.md) |
| Product scraper | Own shop | Name, price, stock, picture | Structured data |
| Email finder | Websites of companies | Office addresses such as `info@`, with the page | Contact page, `mailto:` |
| Number finder | Websites of companies | Office number, WhatsApp link, with the page | `tel:`, `wa.me`, structured data |
| Lead finder | Business type + area | Name, address, website, phone, rating | Google Places API |
| Lead check | List | Valid number form, mail server exists, duplicate, already customer | Our code |
| Company details | Website | Field, city, social pages, technology | Own website of the company |

## 2. How the lead finder works

1. Person enters "dentist", "Wakad, Pune", at most 100 results.
2. Google Places gives the companies. We may keep the **place id**; [Google's terms](https://developers.google.com/maps/documentation/places/web-service/policies) limit storing the rest, so it is loaded again when needed.
3. For each company with a website our crawler reads the home, contact and about page. This data comes from the company itself and can be saved with source and date.
4. Score 0 to 100: has website, slow website, no SSL, few reviews, no booking. It shows **why** the company may need our help.
5. AI writes a first message about one real problem, such as "your home page has 14 pictures over 500 KB".
6. A person checks it and calls or writes one by one. Answer "yes" → consent saved → CRM.

## 3. What is allowed

| Allowed | Not built |
|-|-|
| Public pages of companies | Pages behind a login |
| Office addresses and numbers | Private numbers of people |
| Official APIs | Reading Google Maps, LinkedIn, Instagram, JustDial by robot |
| One personal first message | Bulk WhatsApp or SMS to found numbers |
| "Remove my data" page | Selling lists |

Reasons: WhatsApp asks for consent before a business writes first, networks forbid robots in their terms, and India's data protection law covers personal data. **Have a lawyer check this page before launch.** Every found contact gets `consent = none`, and the server refuses it in a campaign.

## 4. Crawler rules

- Read `robots.txt`, one request a second per website, own name "GrowthikBot" with a contact page.
- Plain request first, browser only when a page is empty without JavaScript.
- Only public internet addresses, checked again after every redirect, at most 5 redirects, 10 MB, 20 seconds.
- No captcha tricks and no changing addresses to avoid a block. A blocked page says "This website does not allow it".
- Same page asked again within 24 hours: answer from storage.

## 5. Data and API

`scrape_jobs(kind, input, state, pages_done, credits)`, `scrape_results(job_id, url, data_json, expires_at)`, `found_companies(place_id, website, source_url, found_at, score, reasons)`, `suppression_list(value_hash)`.

`POST /data/jobs`, `GET /data/jobs/{id}`, `GET /data/jobs/{id}/export`, `POST /data/leads/{id}/to-crm`, `POST /privacy/remove`.

Results are deleted after 30 days unless moved to the CRM. Limits per plan: pages, lead searches, exports.

## Done when

- [ ] For 50 test companies, 9 of 10 found numbers are really on the shown page.
- [ ] A found number cannot be put into a WhatsApp campaign without consent.
- [ ] Private addresses, also after a redirect, are refused.
- [ ] A removed address never comes back in a new search.
