# AI feedback, recommendations आणि connections

**थोडक्यात:** प्रत्येक report च्या वर "आज ही 3 कामे करा" दिसेल: कारण, अपेक्षित फायदा आणि "करा" button सह.

## 1. How an advice is made

1. **Code finds the problem** with a rule and real numbers. AI does not search for problems on its own.
2. AI explains it in simple Marathi, Hindi or English and proposes the change.
3. Code checks that every number in the text exists in the data. If not, the text is thrown away.
4. The person sees: problem, proof, change, risk, time.
5. "Do it" shows before and after → approval → change → check → undo possible.
6. After 14 days: did it help? Show the result, also when it did not.

| Area | Rule | Advice |
|-|-|-|
| Images | Over 200 KB in the visible part | Make smaller version, show saving |
| SEO | Position 5 to 15, few clicks | New title, 3 versions |
| WhatsApp | Read below own middle value in 3 campaigns | Other time or first line |
| Keywords (WhatsApp) | Word without answer 5 times in 7 days | Create an answer |
| Google Ads | Search term cost over 2 × target, no lead | Exclude it |
| Leads | No contact within 1 hour | Give to another person |

Buttons "Useful", "Not useful" with a reason, "Later". The same advice does not return for 30 days after a no.

## 2. Pictures from a website link

Link → read sitemap and pages → collect `img`, `srcset`, `picture`, CSS, share picture → join duplicates by address and content → read size, format, shown width, alt text → problems → better copy → approve → update through [website connect](../modules/12-website-connect.md) → open the page and check. Full details in [module 11](../modules/11-image-seo.md).

## 3. Connections: which and how

"MCP" lets an AI assistant use a service. For our own reports and jobs we use the normal API, because it is faster and always gives the same form. MCP comes on top for the assistant.

| Service | For | Way | Approval outside |
|-|-|-|-|
| Google sign-in | Login | OAuth | App check for public use |
| Search Console, GA4 | SEO and visitors | API; GA4 also MCP | Google check of rights |
| Google Ads | Campaigns, keywords | API; MCP for reading | Developer token |
| Merchant Center | Products | API | Google account |
| Business Profile | Local SEO, reviews | API | Request to Google |
| Meta Ads, pages, Instagram | Ads, posts, messages | API; MCP for the assistant | App review, verified business |
| WhatsApp | Messages | Cloud API | App review, verified business |
| Microsoft Ads, Clarity | Ads, heat maps | API | Developer token |
| WordPress, Shopify | Update website | Plugin or app | Shop approval |
| GitHub | Update code | App with a change request | None |
| Razorpay | Payments | API and webhook | Account check |

More in [connections](../03-integrations-and-mcp.md).

**Rules for MCP:** read only at first; every write needs a person's yes; only servers of the company itself or our own; the assistant never sees keys; every call is in the audit log; text from a website never counts as an order.

## 4. What the owner must do

| Task | Who | Without it |
|-|-|-|
| Meta business verification | Owner | No WhatsApp beyond 250 people a day |
| Meta app and review | Owner with us | No messages for customers |
| Google Cloud project and check | Owner with us | Only test users |
| Google Ads developer token | Owner | No keyword numbers |
| AI provider with monthly limit | Owner | No AI texts |

## Done when

- [ ] No advice contains a number that is not in the data (100 tests).
- [ ] Each change can be undone.
- [ ] A command hidden in a web page is ignored and reported.
