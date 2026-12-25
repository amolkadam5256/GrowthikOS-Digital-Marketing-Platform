# Leads, booking आणि giveaways

**थोडक्यात:** Lead आली की 10 सेकंदांत phone वर सूचना, एका tap मध्ये WhatsApp, booking link, आणि meeting आधी ग्राहकाची पूर्ण माहिती.

## 1. Instant lead alert

**From** [Privyr](https://www.privyr.com/): alert, ready personal message, interest tracking, team view.

1. Lead saved → choose person → message to phone: web push first, then email; later the app.
2. Alert has name, source, city and wish, but no phone number on the locked screen.
3. Tap → lead page → "WhatsApp" opens `wa.me` with the ready text. It works on day one without the WhatsApp API.
4. Buttons after the call: spoke, no answer, call later, not suitable. One tap, one timeline entry.
5. Shared files get their own link: "opened the brochure twice". Tell the visitor in the privacy notice.
6. Manager sees the time to first contact per person, middle value, not only the average.

New: `push_subscriptions`, `lead_alerts(seen_at, contacted_at)`, `shared_files(token, views)`.

## 2. Relationship brief

**From** [Rytr](https://rytr.me/): collects mail, chat, calendar and notes into one brief, prepares meetings, shows who has gone quiet, drafts the next message; the person decides.

- Lead page: "In 5 lines": who, what they want, last contact, promise, next step. Each line links to its source.
- Every morning: who to answer, who is quiet for 14 days, promises due today.
- First only data inside GrowthikOS. Gmail and Calendar later, with their own consent; Google may ask for a security review of such access.
- Private notes stay out of the brief for others.

## 3. Booking

**From** [TidyCal](https://tidycal.com/): page with services, calendar sync, payment, packages.

**Page:** `/tools/bookings`, public `/book/[name]`.

1. Service: length, price, place or online, breaks, latest notice, questions.
2. Free times = working hours − calendar − bookings − breaks, in the visitor's timezone.
3. **Hold** a time for 10 minutes with a unique rule in the database on person and time, so two people cannot take it.
4. Payment through the seller's own Razorpay. The booking is sure only after the signed answer of the server.
5. Confirmation by email and WhatsApp template, calendar file, reminder 24 hours and 1 hour before, link to move or cancel.
6. Google Meet or Zoom link through their official connections.
7. The visitor becomes a lead with source. No-show starts a workflow.

New: `booking_services`, `availability_rules`, `bookings`, `booking_holds`, `calendar_connections`.

## 4. Giveaways

**From** [KingSumo](https://kingsumo.com/): extra entries for sharing, own questions, embed, consent, languages.

**Page:** `/tools/giveaways`, public `/win/[slug]`.

- Rules, prize, dates, age, winners and contact are required before publishing.
- One entry per confirmed phone or email. Friends count only after they confirm. Limits per device and network; suspicious entries are shown, not silently removed.
- Winner: random choice by the server from a saved list, time and method logged, so it can be shown later.
- Taking part does not mean yes to marketing. That is a separate, empty checkbox.
- Do not reward likes or shares where a network forbids it. Chance games with payment can be a lottery: **ask a lawyer in India before launch.**

New: `giveaways`, `giveaway_entries`, `giveaway_draws`.

## 5. B2B contacts

[Highperformr](https://www.highperformr.ai/) offers a large contact database and buying signals. We do not copy or buy personal data. Useful and safe: company data from its own website, "company raised money" from public news, and forms that ask the person.

## 6. Loyalty

[XStak](https://xstak.com/) is a system for shops: orders, stock, till, delivery, loyalty. Too large and another market. Later only points and coupons connected to Shopify or WooCommerce.

## Done when

- [ ] Test lead → phone alert within 10 seconds, median measured over 50 leads.
- [ ] 20 people press the same time at once: one booking, 19 clear answers.
- [ ] Payment without a correct signature books nothing.
- [ ] A giveaway draw can be repeated from its log with the same result.
