# Platform flow: कोणत्या page वर काय

## 1. नवीन user चा प्रवास

```mermaid
flowchart LR
  A[Website os.growthikmedia.com] --> B[Free website audit]
  A --> C[Sign up]
  B --> C
  C --> D[Google, Facebook, GitHub, Microsoft किंवा password]
  D --> E[Company ची माहिती]
  E --> F[Website link टाका]
  F --> G[पहिला audit background मध्ये]
  E --> H[GA4, Ads, WhatsApp जोडा]
  G --> I[Home: आज काय करायचे]
  H --> I
```

ध्येय: sign up नंतर पाच मिनिटांत user ला स्वतःच्या website ची पहिली खरी माहिती दिसावी. Connection लागले नाही तरी SEO audit चालला पाहिजे.

## 2. रोजचे काम

```mermaid
flowchart LR
  S[Data: ads, GA4, Search Console, WhatsApp, forms] --> T[रोजची साठवण]
  T --> H[Home: 3 महत्त्वाची कामे]
  H --> M[Module उघडा]
  M --> X[हाताने बदल]
  M --> Y[AI ची सूचना]
  X --> P[आधी आणि नंतर दाखवा]
  Y --> P
  P --> Q[मान्यता]
  Q --> R[Website, ad किंवा message वर लागू]
  R --> L[Log आणि Undo]
```

नियम: AI सुचवतो, माणूस मान्य करतो, server लागू करतो. पैसे, publish, bulk message आणि delete साठी मान्यता नेहमी लागते.

## 3. Lead चा प्रवास

`Ad / Form / WhatsApp / Import → duplicate तपासणी → source नोंद → योग्य व्यक्तीला assign → WhatsApp welcome → follow-up task → Qualified → Proposal → Won / Lost → कोणत्या ad मधून विक्री आली याचा report`

## 4. सार्वजनिक website

| Page | त्यावर काय | स्थिती |
|-|-|-|
| `/` | ओळख, products, demo, plans | आहे |
| `/products`, `/products/[slug]` | 15 products | आहे; SEO, Image SEO, Local SEO, AI search वेगळे करायचे |
| `/solutions/[slug]` | 11 industries | आहे |
| `/pricing`, `/integrations`, `/ai-agents` | Plans, connections, agents | आहे |
| `/resources/*`, `/about`, `/contact`, `/book-demo` | मदत आणि संपर्क | आहे |
| `/free-tools/website-audit` | एका page चा मोफत audit, login शिवाय | **नवीन** |
| `/free-tools/image-checker` | एका page च्या images | **नवीन** |
| `/free-tools/meta-preview`, `/utm-builder`, `/whatsapp-link`, `/qr-code` | लहान मोफत tools | **नवीन** |
| `/compare/[competitor]` | खरी, स्रोत असलेली तुलना | **नवीन** |
| `/status` | Service चालू आहे का | **नवीन** |

मोफत tools मधून Google वरून लोक येतात. Seobility, AiSensy आणि Privyr हे तिन्ही त्यांच्या site वर मोफत tools देतात. आपल्या मोफत tools ना प्रति IP limit हवी.

Login नंतरची pages `/tools/...` वापरतात, म्हणून मोफत pages चा address `/free-tools/...` आहे.

## 5. Login नंतरची pages

| Menu | Page | काय दिसते | स्थिती |
|-|-|-|-|
| Home | `/home` | आजची 3 कामे, बदललेले आकडे, setup किती पूर्ण | अर्धवट |
| Dashboard | `/dashboard` | खर्च, leads, विक्री, traffic, तारीख निवड | अर्धवट |
| Leads | `/tools/crm/leads`, `/pipeline`, `/contacts`, `/companies` | यादी, board, पूर्ण इतिहास | नवीन |
| WhatsApp | `/tools/whatsapp/*` | Overview, inbox, contacts, campaigns, templates, chatbot | अर्धवट |
| Email | `/tools/email/*` | Lists, campaigns, templates, reports | अर्धवट |
| SEO | `/tools/seo/audit`, `/images`, `/keywords`, `/backlinks`, `/ai-search`, `/local` | चुका, images, rankings | नवीन |
| Ads | `/tools/google-ads`, `/tools/meta-ads`, `/tools/shopping` | Campaigns आणि सूचना | नवीन |
| Social | `/tools/social/calendar`, `/composer`, `/inbox`, `/reports` | Posts आणि comments | नवीन |
| Content | `/tools/content/*` | लेखन, images, brand kit, library | नवीन |
| Automation | `/tools/automation/*` | Workflows, runs, templates | नवीन |
| Pages | `/tools/pages/*` | Landing pages, forms | नवीन |
| Work | `/tools/projects`, `/calendar`, `/approvals` | Tasks आणि मान्यता | नवीन |
| Reports | `/tools/reports/*` | Client report, schedule, share link | नवीन |
| AI | `/tools/ai` | Chat, सुचवलेले बदल | नवीन |
| Connections | `/settings/connections` | GA4, Ads, Meta, website; शेवटचा sync | नवीन |
| Team | `/dashboard/team`, `/roles` | लोक, roles, invites | आहे |
| Security | `/dashboard/security`, `/audit-logs` | Sessions, चुकीचे logins, इतिहास | अर्धवट |
| Billing | `/billing` | Plan, usage, invoices | अर्धवट |
| Admin | `/dashboard/admin` | फक्त Growthik team: सर्व ग्राहक | आहे |

## 6. प्रत्येक module page चा एकच साचा

1. वर: नाव, website किंवा client निवड, तारीख, **Refresh** आणि "शेवटचे update: 10:32".
2. 3 ते 5 मोठे आकडे, मागील काळाशी तुलना.
3. "आधी हे करा": परिणामानुसार क्रम लावलेली कामे.
4. यादी: search, filter, sort, export.
5. एका ओळीवर click: उजवीकडे तपशील, हाताने बदल, AI सूचना, आधी/नंतर, मान्यता, इतिहास.
6. सहा अवस्था: loading, रिकामे, जोडलेले नाही, परवानगी नाही, plan limit, error (पुन्हा प्रयत्न करा).

## 7. कोण काय पाहतो

| Role | पाहू शकतो | बदलू शकतो |
|-|-|-|
| Owner, Admin | सर्व | सर्व (organization delete आणि transfer फक्त Owner) |
| Sub-admin | Team, रोजचे काम, billing पाहणे | Billing आणि roles नाही |
| Member | Contacts, campaigns, reports | Contacts, campaigns |
| Finance | Billing, reports | Billing |
| Viewer | दिलेले भाग | काही नाही |
| Client *(नवीन)* | फक्त स्वतःचे workspace आणि reports | Approve किंवा बदल सुचवणे |
