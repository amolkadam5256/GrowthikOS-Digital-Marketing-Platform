# 15. Local SEO

**थोडक्यात:** "माझ्या जवळचा dentist" शोधल्यावर Google Maps वर दिसणे. Profile, reviews आणि शहरानुसार ranking.

**Status:** New. **Rights:** `seo.read`, `seo.write` *(new)*.

## Screens

`/tools/local` all branches, `/tools/local/[id]` profile health, `/reviews` one list with reply, `/posts`, `/rankings` map by area.

## Logic

1. Connect Google Business Profile. Access to its API must be requested from Google. Check the current steps before planning dates.
2. Profile checks: category, hours, holidays, phone, website, photos, services, questions.
3. Name, address and phone must be the same on the website, profile and directories.
4. Reviews: sort by feeling and topic, AI writes a reply in the customer's language, a person approves.
5. Ask every customer for a review, not only happy ones. Never buy or write reviews.
6. A review with 1 or 2 stars tells the manager at once and makes a task.
7. Local structured data and one real page per branch. No copied pages for every village.
8. Rank by area needs a paid provider. Later.

## Data

`locations`, `location_metrics_daily`, `reviews`, `review_replies`, `local_posts`.

## API

`GET /local/locations`, `POST /local/reviews/{id}/reply`, `POST /local/posts`, `POST /local/review-requests`.

## Done when

- [ ] A reply appears on a real profile only after approval.
- [ ] Changed hours on the website and profile are noticed.
- [ ] The review link works from WhatsApp and a QR code.
