# Quick tools: 40 लहान tools

**थोडक्यात:** SmallSEOTools, Pi7, RealFaviconGenerator, VideoSchema यांची रोज लागणारी कामे एका page वर. बहुतेक आपला खर्च न वाढवता चालतात आणि Google वरून नवीन लोक आणतात.

**Page:** `/tools/quick` (search, favorites, recently used) आणि निवडक tools `/free-tools/[slug]` वर login शिवाय.

**From the sites:** SmallSEOTools groups its tools as text, images, keywords, backlinks, website, tracking, domains, meta tags and PDF. Pi7 sells an ad-free version for Rs 49 a month and has many pages for one exact size, such as "compress to 200 KB". That shows what people search for.

## A. Images

| Tool | Input → result | How | Runs in |
|-|-|-|-|
| Compress | Picture + quality → smaller file | Encode as WebP, AVIF, JPEG | Job |
| Compress to exact size | Picture + KB | Search for the quality by halves, then reduce width | Job |
| Resize | Width, height, cm or % | High quality filter; cm needs DPI | Browser |
| Social sizes | Picture → Instagram, story, YouTube, LinkedIn, WhatsApp | Crop around the main subject, let the person move it | Browser |
| Instagram grid | Picture → 3, 6, 9 parts | Cut and number | Browser |
| Convert | HEIC, WebP, AVIF, PNG, JPG | Decode and encode | Job |
| Remove background | Picture → PNG | Model or provider | Job |
| Watermark | Pictures + own logo | Position, opacity, bulk | Browser |
| Remove hidden data | Photo → clean photo | Drop EXIF, show what was in it | Browser |
| Text from picture | Picture → text | Tesseract | Job |
| Favicon set | Logo → all icons + code | ICO, SVG, Apple, Android, manifest, preview in Google | Job |
| Color palette | Picture or color → palette | Group colors, contrast check, save in brand kit | Browser |

## B. SEO and website

| Tool | Input → result | How |
|-|-|-|
| Quick page score | Link → top 10 problems | The first page of [module 10](../modules/10-seo-audit.md) |
| Meta tag check | Link → title, description, preview | Read HTML, measure width in pixels |
| Meta tag writer | Topic → 3 versions | AI, length checked by code |
| Share preview | Link → Facebook, WhatsApp, X, LinkedIn cards | Open Graph and Twitter tags |
| robots.txt maker and tester | Rules, address → allowed or not | Parser; warn when the whole site is closed |
| Sitemap maker | Site → XML | From a finished crawl |
| Structured data maker | Form → JSON-LD | Company, local business, article, product, FAQ, event, **video** |
| Redirect checker | Link → every step | Follow by hand, find loops |
| Broken links | Page → list | Check with limits per host |
| Keyword density | Text or link → table | Count words, Marathi letters included. Say that there is no ideal percentage |
| Speed test | Link → LCP, INP, CLS | PageSpeed API |
| Is it down | Link → state and time | Request from our server |
| SSL and domain age | Domain → dates | Certificate, RDAP |
| DNS and email check | Domain → SPF, DKIM, DMARC | DNS lookup |

For video data ask name, description, thumbnail, upload date, length and address, and give the matching video sitemap line.

## C. Text

| Tool | How |
|-|-|
| Word and letter count, limits per network | Browser |
| Upper and lower case, clean spaces | Browser |
| Rewrite, shorten, change tone | AI |
| Grammar in Marathi, Hindi, English | AI, shows changes in color |
| Summary | AI |
| Speech to text | Job, see [04](04-video-and-audio.md) |
| LinkedIn bold and italic | Unicode letters in the browser. Warn: screen readers and search may not read them, use for a few words |
| Google Ads text | Up to 30 and 90 letters, checked by code |

## D. Links and documents

| Tool | How |
|-|-|
| UTM link | Saved names, so one source has one spelling |
| Short link | `/s/abc`; check for harmful addresses, count clicks without storing full IPs |
| QR code | PNG, SVG, logo; can point to a changeable short link |
| WhatsApp link | Number and ready message |
| Merge, split, compress PDF | Job |
| Pictures to PDF | Browser |

## Not included, and why

| Tool on those sites | Reason |
|-|-|
| Video downloaders for Instagram, Facebook, TikTok | Breaks the networks' rules and often copyright |
| Fake name and credit card generator | Used for fraud |
| Face search | Privacy |
| Backlink maker | Spam links can harm a website |
| Unlocking other people's PDFs | Rights |
| "AI humanizer" | Made to deceive |
| AI detector | Not reliable enough to judge people |
| Domain authority | A number of private companies, not of Google. Only with a paid source and its name |
| Plagiarism check | Needs a paid web index. Later |

## Free pages

Each free page has the tool on top, short help, real questions, related tools and one button "Save in GrowthikOS". 5 uses a day per IP, files deleted after 1 hour. No page may exist only to repeat the same tool with other words.

## Done when

- [ ] A 5 MB photo becomes less than 200 KB in 5 seconds on our server.
- [ ] A phone photo in HEIC works.
- [ ] Marathi words are counted correctly.
- [ ] The favicon set passes RealFaviconGenerator's own checker.
- [ ] Private addresses are refused by every link tool.
