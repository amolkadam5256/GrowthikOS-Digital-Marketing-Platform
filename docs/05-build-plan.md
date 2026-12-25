# काय आधी बनवायचे

## 1. क्रम

| टप्पा | काय | का आधी | पूर्ण झाल्याची खूण |
|-|-|-|-|
| 0. पाया | Packages update, hosting, Redis, Celery, SMTP, backup | यावर सर्व अवलंबून | एक job चालतो, email येतो, backup परत लावता येतो |
| 1. Login | [Module 01](modules/01-login-and-security.md): location, active logins, Google login सुरू | तुमची पहिली मागणी, पाया तयार आहे | दुसऱ्या शहरातून login केल्यावर इशारा येतो |
| 2. SEO | [10](modules/10-seo-audit.md), [11](modules/11-image-seo.md), [12](modules/12-website-connect.md) | कोणत्याही app review शिवाय लगेच उपयोगी, आपले वेगळेपण | Link टाकून image दुरुस्त होते आणि undo चालते |
| 3. पैसे | [Module 24](modules/24-billing-and-invoices.md): Razorpay | विक्री सुरू | खरे ₹1 payment आणि refund |
| 4. Leads | [05](modules/05-crm-and-leads.md), [09](modules/09-landing-pages-and-forms.md) | रोजचा वापर | Form मधून आलेला lead assign होतो |
| 5. WhatsApp | [06](modules/06-whatsapp.md), [08](modules/08-automation.md) | भारतात सर्वात जास्त मागणी | खरा template message जातो आणि read दिसतो |
| 6. आकडे | [04](modules/04-tracking.md), [19](modules/19-google-and-microsoft-ads.md), [20](modules/20-meta-ads.md), [03](modules/03-dashboard-and-reports.md) | App review ला वेळ लागतो | Report provider शी जुळतो |
| 7. AI आणि content | [22](modules/22-ai-assistant.md), [17](modules/17-content-studio.md), [18](modules/18-social-media.md) | आधी data लागतो | उत्तरासोबत source दिसतो |
| 8. विस्तार | [13](modules/13-keywords-and-competitors.md), [14](modules/14-ai-search.md), [15](modules/15-local-seo.md), [16](modules/16-web-data-tools.md), [21](modules/21-merchant-center.md), [23](modules/23-projects-and-approvals.md), 07 | बाहेरचा data विकत लागतो | ग्राहक वापरतात |

हा क्रम ROADMAP च्या जुन्या क्रमापेक्षा वेगळा आहे: SEO आता आधी आहे. कारण त्याला Google किंवा Meta च्या मान्यतेची गरज नाही आणि तुम्ही त्याची सर्वात स्पष्ट मागणी केली आहे.

Google आणि Meta चे app review अर्ज टप्पा 1 मध्येच सुरू करा. ती वाट पाहण्याची वेळ वाया जाऊ नये.

## 2. 1 दिवसाचे काम 15 ते 20 मिनिटांत: ध्येय

| काम | आपण काय automatic करतो | माणूस काय करतो |
|-|-|-|
| 100 images चे alt text आणि size | शोधणे, compress, AI alt text | पाहणे, मान्यता |
| Client चा महिन्याचा report | आकडे, charts, सारांश | एक टिप्पणी, पाठवणे |
| आठवड्याचे 7 posts | Ideas, captions, sizes, वेळ | निवड, मान्यता |
| 50 pages चे titles, descriptions | चुका आणि नवीन मजकूर | तपासणे |
| नवीन leads चा follow-up | Assign, welcome message, आठवण | बोलणे |

हे ध्येय आहे, सिद्ध झालेला आकडा नाही. पहिल्या 5 ग्राहकांवर वेळ मोजा, मगच website वर लिहा.

## 3. Plan limits: प्रस्ताव

आकडे तुमच्या मान्यतेनंतर `backend/scripts/seed_plans.py` आणि `frontend/lib/pricing.ts` मध्ये एकत्र बदलायचे.

| काय मोजायचे, महिन्याला | Free | Starter ₹1,999 | Professional ₹4,999 | Business ₹9,999 |
|-|-|-|-|-|
| Websites | 1 | 3 | 10 | 50 |
| Audit केलेली pages | 50 | 1,000 | 10,000 | 50,000 |
| Image optimization | 20 | 500 | 5,000 | 25,000 |
| Tracked keywords | 0 | 50 | 300 | 1,500 |
| AI credits (आज) | 0 | 0 | 500 | 2,000 |
| AI credits (प्रस्ताव) | 50 | 200 | 1,000 | 5,000 |
| Workflow runs | 0 | 1,000 | 20,000 | 1,00,000 |
| Social accounts (आजचेच आकडे) | 2 | 5 | 15 | 50 |

Enterprise साठी आकडे करारात लिहायचे. आत्ता pricing page वर Free आणि Starter मध्ये SEO, CRM आणि AI "नाही" आहे, आणि workflows फक्त Business मध्ये आहेत. वरील प्रस्ताव मान्य केल्यास तो page बदलावा लागेल.

## 4. बाहेरचा खर्च

| गोष्ट | कसा खर्च | कधी लागेल |
|-|-|-|
| Hosting, Postgres, Redis | महिना | टप्पा 0 |
| Email (SMTP) | प्रति email | टप्पा 0 |
| IP location database | मोफत किंवा महिना | टप्पा 1 |
| WhatsApp | प्रति message, ग्राहकाकडून वेगळे | टप्पा 5 |
| AI models | प्रति वापर, credits ने मर्यादित | टप्पा 2 पासून थोडे |
| Rankings, backlinks data | प्रति शोध; उदा. [DataForSEO](https://dataforseo.com/apis/serp-api/pricing) | टप्पा 8 |

नेमके आकडे नोंदवलेले नाहीत, कारण वापराशिवाय अंदाज चुकीचा ठरेल. प्रत्येक सेवा घेण्याआधी तिची किंमत page पाहा.

## 5. कायदा

[DPDP Rules](https://www.taxmann.com/post/blog/analysis-indias-dpdp-act-and-rules/) नोव्हेंबर 2025 मध्ये जाहीर झाले. मुख्य जबाबदाऱ्या मे 2027 पासून लागू होतील असे कायदे-संस्थांची pages सांगतात. त्यात संमती, स्पष्ट सूचना, data चोरीची माहिती (Board ला सविस्तर अहवाल 72 तासांत) आणि logs साठवणे येते. Live जाण्याआधी वकिलाकडून तपासून घ्या.

## 6. तुमचे निर्णय

1. SEO आधी की CRM आधी? शिफारस: SEO.
2. Plan limits चा वरील प्रस्ताव मान्य आहे का?
3. Hosting कुठे?
4. Google Cloud, Meta, GitHub आणि Microsoft वर app कोणत्या company खात्याने बनवायचे?
5. Client ला स्वतःचा login द्यायचा का?

Tools चा क्रम: [tools/09-build-order-and-cost.md](tools/09-build-order-and-cost.md).
