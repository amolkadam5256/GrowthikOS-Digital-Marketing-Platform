# 18. Social media

**थोडक्यात:** एकदा post बनवा, सर्व networks वर योग्य आकारात आणि ठरलेल्या वेळी टाका. Comments एका जागी.

**Status:** New. **Rights:** `social.read`, `social.write`, `social.publish` *(new)*.

## Screens

`/tools/social/calendar` drag to another time, `/composer` with a preview per network, `/inbox` comments and messages, `/reports`, `/accounts`.

## Networks, in order

1. Instagram and Facebook. 2. Google Business Profile. 3. LinkedIn. 4. YouTube. 5. X, Threads, Pinterest. Each one needs its own app and review. Check price and rules before starting it.

## Logic

1. One post, own text and size per network.
2. States: Draft, Waiting for approval, Planned, Publishing, Live, Failed.
3. At the planned time a job publishes with its own key, so a retry never posts twice. If unsure, ask the network first.
4. Instagram limit: read it from the network's own endpoint, do not write a number in code. Meta's pages show both 100 and 50 in 24 hours ([docs](https://developers.facebook.com/documentation/instagram-platform/content-publishing)).
5. Check beforehand: picture size, video length, expired connection. Warn the evening before, not after a failure.
6. Best time from own results of the last 90 days. With little data say so.
7. Comments: sort question, praise, complaint, spam. AI writes a reply, a person sends it. A buying question becomes a lead.
8. Pause all posts with one button, for example on a day of mourning.

## Data

`social_accounts` is already used for login, so name these `social_channels`, `social_posts`, `social_post_targets`, `social_comments`, `social_metrics_daily`.

## API

`GET|POST /social/posts`, `POST /social/posts/{id}/approve|publish|cancel`, `GET /social/inbox`, `POST /social/comments/{id}/reply`.

## Limits and done when

Counted: connected accounts, posts per month.

- [ ] A post goes live within one minute of the planned time.
- [ ] One network failing does not stop the others and is shown clearly.
- [ ] A post without approval cannot go live when approval is on.

## Tool details

From the saved tools: [05-social-growth](../tools/05-social-growth.md).
