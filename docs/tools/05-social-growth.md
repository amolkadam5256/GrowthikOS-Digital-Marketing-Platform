# Social growth: planner, Instagram automation, link in bio

**थोडक्यात:** Comment मध्ये "PRICE" लिहिले की लगेच DM, तिथून lead CRM मध्ये. सर्व posts एका calendar मध्ये. Bio मध्ये एकच सुंदर link.

**Learned from:** [Metricool](https://metricool.com/) (planner, inbox, SmartLinks, Flows, client approval), [Omnybox](https://omnybox.com/) (comments, story replies, direct messages, email sequences), [Typegrow](https://typegrow.com/) (LinkedIn through the official API), Beacons (link in bio, shop, media kit).

**Which networks first in India?** [StatCounter, November 2026](https://gs.statcounter.com/social-media-stats/all/india): YouTube 42.85%, Facebook 33.08%, Instagram 15.05%, X 5.82%, LinkedIn 1.48%. This measures visits that networks send to websites, not the number of users.

## 1. Comment to message

**Page:** `/tools/social/automations`

Screen: choose post or "all new posts" → words such as `price, किंमत, कीमत` → public reply (3 versions) → private message with button → what happens next.

Meta's rules, built into the server:

| Rule | What we do |
|-|-|
| [One private reply per comment, within 7 days](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/features/private-replies) | Unique key on the comment id, refuse late ones |
| More messages only after the person answers, then 24 hours | Store `window_until`, block sending after it |
| Business or creator account, app review | Check while connecting |
| Call limits | Queue per account, slow down on a warning |

Flow: webhook → check signature → save event once → find rule → reply publicly → private message → person answers → ask name and phone → lead in [CRM](../modules/05-crm-and-leads.md) with post and ad → person takes over when needed.

Do not answer own comments, do not answer the same person twice in 24 hours for one rule, stop on "stop" or anger, never pretend that a bot is a person.

Data: `social_rules(channel_id, trigger, keywords, post_ids, steps_json, active)`, `social_events(external_id unique)`, `social_threads(window_until, assigned_to, bot_paused)`.

## 2. Planner

As in [module 18](../modules/18-social-media.md), plus:

- Lists that repeat: "every Monday one review". Never the same text twice within 30 days.
- First comment, tags, alt text, cover picture.
- Client approval by link without login, on an exact version.
- Festivals of India as a suggestion. A person decides, dates are checked every year.

## 3. LinkedIn

- Carousel: 6 to 8 slides as PDF, hook, preview, bold text from [Quick tools](01-quick-tools.md).
- Publishing to a company page needs the [Community Management API](https://learn.microsoft.com/en-us/linkedin/marketing/community-management-app-review): registered company, verified page, a separate app, a video of the login. First a small development level, then a second application. Start early.
- No automatic connection requests, no visiting profiles, no reading of profiles. That can close the customer's account.
- A library of posts by others: only save links with own notes.

## 4. Link in bio

**Page:** `/tools/pages/bio`, public address `/b/[name]` or own domain.

Blocks: buttons, WhatsApp, form, product, video, map, booking, latest posts. Visits and clicks per link and day, without full IPs. Loads within 1 second on 4G, works without JavaScript. Names such as `admin` are reserved; links are checked for harmful sites. Selling digital products comes later, with the payment going to the seller's own Razorpay account.

Media kit: a page with followers, reach and rates from connected accounts, date shown. No numbers typed by hand without the label "entered by the owner".

## API

`GET|POST /social/rules`, `POST /social/rules/{id}/test`, `POST /social/webhook`, `GET|PUT /bio-pages/{id}`, `POST /bio-pages/{id}/publish`.

## Done when

- [ ] A real comment gives a message within 10 seconds and a lead with the right post.
- [ ] The same webhook five times gives one message.
- [ ] After 24 hours without an answer the server refuses to send.
- [ ] A taken-over chat gets no bot message.
