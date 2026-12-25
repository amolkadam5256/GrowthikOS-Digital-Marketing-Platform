# 06. WhatsApp automation

**थोडक्यात:** एका जागी inbox, bulk campaign, keywords, workflows आणि reports. ग्राहकाला पाठवण्याआधीच दिसेल: Meta किती घेते, आपण किती घेतो, कोणाला message जाणार नाही आणि का.

**Status:** Partly: contacts, templates and campaigns are stored. Groups, quick replies, keywords, pipeline, tasks and the campaign report work. The overview shows real numbers. Connecting a number, sending, receiving, templates with Meta's approval, broadcasts and keyword answers are built and tested against a stand-in for Meta, not yet with a real Meta app: [steps](../07-whatsapp-connection.md). **Rights:** `campaigns.read`, `campaigns.write`, *(new)* `campaigns.send`, `chat.assign`, `wallet.read`, `wallet.write`.

**Learned from:** Elintom Reach, seen signed in on 25 December 2026 with the owner's permission. Only menus, forms and columns were read, no customer data.

## 1. What Reach has, and what we do

| Reach | What it does | In GrowthikOS |
|-|-|-|
| Dashboard | Contacts, open chats, queue; sent, delivered, read, replies, failed | Same, plus cost and the reason for failures |
| Team Inbox | Open, pending, chatbot, taken over, resolved; 24-hour window; late first answer; chats from ads | Same |
| AI summary | Short summary of a chat | Same, plus a suggested answer |
| Quick Replies | `/shortcut` with fields | Same |
| Contacts | Import, duplicates, groups, own fields, consent with its source | Same |
| Smart Forms | Public form with booking times, connected to workflows | [Module 09](09-landing-pages-and-forms.md) |
| Broadcasts | Audience, eligible and skipped people with the reason, fields, schedule | Same, plus cost before sending |
| Templates | Text, picture, carousel, buttons, sync with Meta | Same, plus a check before Meta sees it |
| Keywords | Exact, contains, starts with; answer, menu or workflow | Same, plus numbers per keyword |
| Workflows | Drag and drop, 18 triggers | Section 6 |
| Sequences | Series of messages, stops on an answer | Same |
| Queue | Every message, tries, error, retry | Same, with plain words |
| Wallet | Balance, charges, refunds, free service messages used | Section 3 |
| Reports | Campaign, template, team, ads, abandoned carts, money | Section 7 |
| Pipeline, tasks | Sales stages and work | [Module 05](05-crm-and-leads.md), [23](23-projects-and-approvals.md) |

**Where we can be better**

1. Failed messages are only a number and a "Retry" button there. We group them by reason and say which ones must not be tried again.
2. Keywords have no numbers there. We show matches, answers and sales.
3. Workflow filters need JSON there. We use normal fields.
4. Template opens count only broadcasts there. We count workflows and single messages too.
5. Their time was shown in UTC. We use the organization's timezone.

**Overview, built on 25 December 2026** (`GET /whatsapp/dashboard`): contacts, campaigns, open chats, waiting; WhatsApp and email cards with today and this month; sent by channel for 14 days in Indian time; campaigns by status; latest campaigns; latest activity, only for people with `audit.read`. Still missing: cost, reasons of failures, the organization's own timezone.

## 2. Pages

| Page | Content | Main buttons |
|-|-|-|
| `/tools/whatsapp` | Number health, today, month, cost, failures by reason | New campaign |
| `/inbox` | List, chat, customer beside it | Assign, resolve, template, note |
| `/contacts` | Table, filters, groups, consent | Import, merge duplicates |
| `/campaigns` | List with state | New, pause, copy |
| `/campaigns/new` | 1 Audience, 2 Template, 3 Fields, 4 Check and cost, 5 Approve | Send test, schedule |
| `/templates` | State, quality, opens | Create, sync |
| `/keywords` | Keyword, answer, numbers | Add, test |
| `/workflows` | List, canvas, runs | New, test, on or off |
| `/sequences` | Steps with waiting time | New |
| `/queue` | Waiting, sent, failed with reason | Retry the ones that can work |
| `/wallet` | Balance, prices, every entry | Add money |
| `/reports` | Section 7 | Excel, PDF |
| `/settings` | Number, profile, hours, team, limits | Connect |

## 3. Cost: clear for the customer

**Meta's part.** Charged per delivered message by category and by the receiver's country ([Meta](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)).

| Category | India, before GST | Free |
|-|-|-|
| Marketing | ₹0.8631 | In a free entry point window, after a click on an ad that opens WhatsApp |
| Utility | ₹0.115 | Same window |
| Authentication | ₹0.115 | Same window |
| Service (free text within 24 hours) | ₹0.115 | First 1,000 a month per number |
| Meta's own AI agent | $2 per 1 million tokens, about 4 to 5 US cents a message | None |

The rupee prices come from [several](https://blueticks.co/blog/whatsapp-business-api-pricing-india-2026) [providers](https://www.nicomtechnology.com/whatsapp-business-api-pricing-india/), not from Meta's own rate card, which we could not open. One source calls service messages free. **Enter the official INR card before launch.** Meta says prices for India in INR do not change on 1 January 2027.

**Our part.** Recommendation: no extra charge per message. The customer pays Meta directly and us only the plan. Simple, honest and easy to compare.

| Plan | Price a month | Messages a month | Extra per message |
|-|-|-|-|
| Free | ₹0 | 500 | ₹0 |
| Starter | ₹1,999 | 5,000 | ₹0 |
| Professional | ₹4,999 | 25,000 | ₹0 |
| Business | ₹9,999 | 100,000 | ₹0 |
| Enterprise | Agreed | Agreed | Agreed |

These numbers are on the pricing page now, marked "Soon". At the limit: stop marketing, keep answers to customers working, offer the next plan.

**The box before sending, example with 1,000 marketing messages to India:**

| Line | Amount |
|-|-|
| Meta: 1,000 × ₹0.8631 | ₹863.10 |
| GST 18% on Meta's part | ₹155.36 |
| GrowthikOS | ₹0.00, in your plan |
| **Highest total** | **₹1,018.46** |

Below it: "You pay only for delivered messages." GST can differ per customer; ask the accountant.

**Two ways to pay Meta**

| Way | How | When |
|-|-|-|
| A. Customer's own card at Meta | We show costs, never hold money | First version |
| B. Wallet with us | Reserve before sending, charge on delivery, refund failures | Only as an official partner, after advice on tax and payment rules |

## 4. How many messages in bulk

Two limits work together, and the screen shows both.

1. **Meta:** different people per 24 hours outside the window, for all numbers of one business together: [250 for a new business, then 2,000, 10,000, 100,000, unlimited](https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits). 2,000 comes after business verification or good use; later steps depend on quality.
2. **Our plan:** messages per month, see above.

A campaign for 5,000 people with a limit of 2,000 is offered as "3 days: 2,000 + 2,000 + 1,000".

## 5. From click to delivery

1. Choose the audience. Show at once: total, will receive, skipped.
2. Skip with reason: no consent, opted out, wrong number, duplicate, failed before, received marketing in the last 24 hours.
3. Template approved? All fields filled? Picture available?
4. Lock the plan counter, reserve the number, save one row per message with a unique key.
5. A person with `campaigns.send` approves the exact text, audience and highest cost.
6. The queue sends in small groups. "Too fast" from Meta: wait and slow down.
7. Webhook: check the signature, save once, update sent, delivered, read, failed. A late "delivered" never replaces "read".
8. More than 5% failed in the first 100: pause and tell the owner.

**Failures in plain words**

| Reason | Try again? |
|-|-|
| Not on WhatsApp or wrong number | No. Mark the contact |
| Meta held it back because the person got much marketing | Not before 24 hours |
| Window of 24 hours closed | No. Use a template |
| Template paused or refused | No. Fix the template |
| Payment problem at Meta | After payment |
| Too fast, or Meta has a fault | Yes, by itself, up to 5 times |

## 6. Workflows

| Triggers | Actions | Conditions |
|-|-|-|
| WhatsApp message, keyword | Text, template, picture, buttons, list | Message is, contains, type |
| Instagram or Messenger message | Ask a question and save the answer | Has tag, field, status |
| New contact, form sent | Collect pictures | Within 24 hours |
| Tag added, field changed | Add or remove tag, change field | Working hours |
| Campaign sent or answered | Give to a person or the bot | If, else |
| Birthday, fixed time | Task, sales stage, note | A/B split |
| Facebook lead, shop event, abandoned cart | Tell the team, email, webhook | *Ours:* consent, language |
| Webhook | Wait, end | *Ours:* spent, last order |

Rules for running, versions and stopping loops are in [module 08](08-automation.md).

**Ready recipes to start with**

1. Welcome → menu with buttons → product → name and city → lead → person.
2. "PRICE" → price list → wait 1 day → no answer → one reminder → task.
3. Shop offer: button "Shop now" → link, tag "interested"; button "Call us" → task in 5 minutes.
4. Abandoned cart: 1 hour, then 24 hours, stop when bought.
5. Outside working hours: tell the time, keep the question, answer first in the morning.

**Test before switching on:** write as a customer on the right side of the screen. Nothing is really sent.

## 7. Numbers the customer sees

| Report | Columns |
|-|-|
| Campaign | Audience, skipped, sent, delivered, read, answered, button clicks, failed, opted out, cost, cost per answer, leads, sales |
| Template | Category, state, used, delivered %, read %, clicks per button, cost |
| Keyword | Times written, by how many people, last time, answer sent, handed to a person, became lead, words nobody planned |
| Workflow | Started, finished, stopped at which step |
| Team | Chats, first answer (middle value), open, rating |
| Ads | Ad, chats, cost per chat, leads, sales |
| Money | Meta per category and day, free messages used, forecast for the month |

"Read" is lower than the truth because people can switch off read receipts. Say so beside the number. Link clicks are counted with our own short link.

## 8. AI

| Help | Shown as | Safety |
|-|-|-|
| Write a template | 3 versions, correct category | Person sends it to Meta |
| Check a template | "This sounds like marketing, not utility" | Advice only |
| Answer suggestion | Grey text in the inbox | A person presses send |
| Summary | 5 lines when a person takes over | From this chat only |
| Bot from own documents | Answer with source | Unsure: hand to a person. No promises on price or date |
| Advice | "Tuesday 11:00 got more reads in 4 campaigns" | Shows data; needs at least 3 campaigns |

Each advice has "Useful" and "Not useful". The answer changes what is shown next. Customer text is not used to train outside models.

## 9. Security

- Meta's token is encrypted and never sent to the browser.
- Webhooks only with a correct signature. Every event is saved once.
- Another organization's chat, file or campaign answers 404.
- Export of contacts needs a right and is written in the audit log.
- Consent is saved with source, time, text and person. An imported list without proof has no consent.
- "STOP", "बंद", "थांबवा" work at once everywhere.
- Pictures and documents are checked and served with short links.

## 10. Data and API

Exists: contacts, templates, broadcasts, messages, conversations, notes, labels, `contact_groups`, `contact_group_members`, `quick_replies`, `keyword_replies`, `deals`. Routes under `/api/v1/crm`.
Limits: contacts come from the plan; 100 groups, 200 quick replies, 200 keywords, 2,000 deals, 5,000 rows per import.
Built with the connection: `whatsapp_accounts`, `whatsapp_opt_outs`, a queue inside the message tables, and `/whatsapp/account`, `/whatsapp/webhook`, `/whatsapp/templates/{id}/submit`, `/whatsapp/broadcasts/{id}/check|send|resume|stop`. Sending uses the right `campaigns.write`.
Still planned, names may change: `whatsapp_rates(country, category, currency, price, valid_from)`, `message_queue(once_key, state, tries, error_code)`, `webhook_events`, `consents`, `keyword_hits`, `sequences`, `message_costs`.

`POST /whatsapp/connect`, `POST /whatsapp/webhook`, `POST /whatsapp/campaigns/{id}/check|approve|send|pause`, `GET /whatsapp/rates`, `GET|POST /whatsapp/keywords`, `GET /whatsapp/queue`, `POST /whatsapp/queue/retry`, `GET /whatsapp/reports/{kind}`, `POST /whatsapp/conversations/{id}/assign|resolve|summary`.

## 11. Order of work

| Step | What | Needs |
|-|-|-|
| 1 | Real contacts, consent, groups, import | Nothing |
| 2 | Connect number, webhook, inbox | Meta app, verified business |
| 3 | Templates, test message | Approved templates |
| 4 | Queue, campaign, cost box | Nothing: the queue lives in Postgres |
| 5 | Keywords, quick replies, reports | – |
| 6 | Workflows and sequences | Module 08 |
| 7 | AI help | AI provider |

## Done when

- [ ] A real number sends a template and the screen shows "read".
- [ ] The cost box equals Meta's bill for the same campaign, tested with 20 messages.
- [ ] The same webhook five times counts once.
- [ ] A person who opted out gets nothing, also in a scheduled campaign.
- [ ] Two campaigns at the same moment cannot go over the plan.
- [ ] Pause stops within 10 seconds.
- [ ] Each failure shows a reason and what to do.
