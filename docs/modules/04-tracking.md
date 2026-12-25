# 04. Tracking तपासणी

**थोडक्यात:** GA4, Tag Manager, Meta Pixel, Google Ads conversion बरोबर लागले आहेत का ते link टाकून तपासणे. चुकीचे tracking म्हणजे चुकीचा report.

**Status:** New. **Rights:** `analytics.read`; changes `modules.manage`.

## Screens

- `/tools/tracking`: score, found tags, missing tags, duplicates.
- `/tools/tracking/events`: event list, last seen, which goal uses it.
- `/tools/tracking/utm`: link builder with saved names.
- `/tools/tracking/setup`: step by step help per website type.

## What is checked

| Check | Problem it finds |
|-|-|
| GA4 id on every page | Pages without measurement |
| The same tag twice | Double visits |
| Tag before consent | Privacy problem |
| Lead form, call and WhatsApp click events | Leads not counted |
| Meta Pixel and server event with the same event id | Double conversions |
| UTM names | "Facebook", "facebook" and "fb" as three sources |
| Clarity | No recordings |

## Logic

1. A job opens the page in a controlled browser and records tags and requests. It never submits a form.
2. Compare what is on the page with the connected GA4 property.
3. Give each problem a fix: text for the person, or a change through [website connect](12-website-connect.md).
4. Check again weekly. Alert when events that arrived daily stop for 24 hours.
5. Clarity: show friction numbers and a link to recordings. Do not copy recordings.

## Data

`tracking_checks`, `tracking_findings`, `utm_links(name, url, source, medium, campaign, short_code)`.

## API

`POST /tracking/checks`, `GET /tracking/checks/{id}`, `GET|POST /tracking/utm`.

## Security

The page address is entered by a person, so the same protection as in [SEO audit](10-seo-audit.md) applies.

## Done when

- [ ] A test page with two GA4 tags is reported as double.
- [ ] A correct page gives no false warning.
- [ ] Stopped events cause one alert, not one every hour.
