# Reach मधील 41 screens: आपल्याकडे काय आहे, आणि setup कसे करायचे

**थोडक्यात:** 41 पैकी **9 चालतात**, **5 तयार** आहेत पण Meta app ची वाट पाहतात, **4 अर्धवट** आहेत, **3 फक्त नमुना** आहेत आणि **20 अजून बनलेल्या नाहीत**. WhatsApp पाठवणे आणि घेणे बनले आहे. आता Meta app हवा: [पायऱ्या](07-whatsapp-connection.md).

तपासले: 25 डिसेंबर 2026, code आणि browser मध्ये.

## भाग 1. ग्राहकाने काय करायचे

Login करा → **Tools → WhatsApp → Start here**. तिथे याच पायऱ्या दिसतात. पायरी पूर्ण झाली की तिला आपोआप टिक लागते.

| पायरी | कुठे | काय करायचे |
|-|-|-|
| 1 | Settings | तुमचा WhatsApp नंबर जोडा. बाकीच्या पायऱ्या याआधीही करता येतात |
| 2 | Contacts → Import | Excel यादी CSV म्हणून save करा. पहिल्या ओळीत `phone` हवे; `name` आणि `tags` ऐच्छिक. "Example file" मध्ये नमुना आहे |
| 3 | Groups | ग्रुप बनवा, जसे "खरेदीदार". मग "Choose contacts" |
| 4 | Templates | ऑफरचा message लिहा, मग "Send to Meta" |
| 5 | Quick replies | किंमत, पत्ता, वेळ यांची उत्तरे एकदाच लिहा |
| 6 | Keywords | "price" लिहिले तर काय उत्तर द्यायचे ते ठरवा. खाली "Test it" मध्ये तपासा |
| 7 | Pipeline | संभाव्य विक्री जोडा. फोन झाला की card पुढच्या टप्प्यात न्या |
| 8 | Team | कर्मचाऱ्याला त्याचा स्वतःचा login द्या |

**लक्षात ठेवा**

- ज्यांनी WhatsApp message घ्यायला होकार दिला आहे, त्यांचेच नंबर घाला.
- एकच नंबर दोनदा येत नाही. चुकीच्या ओळी import नंतर दाखवल्या जातात.
- एका वेळी जास्तीत जास्त 5,000 ओळी. एकूण किती contacts ते plan वर ठरते.

## भाग 2. तुम्ही (Growthik) काय करायचे

ही कामे एकदाच करायची आहेत. खात्याचा मालक तुम्ही आहात, म्हणून passwords, OTP आणि कागदपत्रे तुम्हीच द्यायची.

### अ. WhatsApp सुरू करणे (सर्वात आधी)

प्रत्येक पायरी सविस्तर: [07-whatsapp-connection.md](07-whatsapp-connection.md). थोडक्यात:

Meta मध्ये "Tech Provider" व्हावे लागते, म्हणजे ग्राहक स्वतःचा नंबर आपल्या software ला जोडू शकतात ([Meta ची official पायरी](https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/get-started-for-tech-providers)).

1. Meta business portfolio आणि एक Meta app बनवा. App मध्ये "WhatsApp" निवडा.
2. **Business verification** करा: नाव, पत्ता, फोन, email, website. Meta कागदपत्रे मागू शकते.
3. App मध्ये logo, category आणि privacy policy चा पत्ता भरा.
4. **App Review** साठी दोन videos द्या: एक message पाठवताना, एक template बनवताना.
5. दोन परवानग्या मागा: `whatsapp_business_messaging` आणि `whatsapp_business_management`.
6. मंजुरीनंतर ग्राहक स्वतःच्या Facebook login ने नंबर जोडतो. Meta चे पैसे ग्राहकाच्या card मधून जातात.

स्वतःच्या test नंबरवर बांधकाम आणि चाचणी मंजुरीच्या आधीही सुरू करता येते.

### ब. बाकीची जोडणी

| काय हवे | तुम्ही काय द्यायचे | त्याने काय सुरू होईल |
|-|-|-|
| Live website | Hosting, `os.growthikmedia.com` | ग्राहकांना वापरता येईल, Meta ला webhook मिळेल |
| जास्त emails | Amazon SES किंवा तशी सेवा, स्वतःचे domain | Email campaigns. Gmail फक्त login च्या emails साठी ठीक आहे |
| Facebook, Instagram posts आणि ads | त्याच Meta app मध्ये वेगळ्या परवानग्या | Calendar, media library, ads चे आकडे |
| AI | AI सेवेची key आणि मासिक खर्चाची मर्यादा | Post कल्पना, उत्तरे, सारांश |
| Online पैसे | Razorpay account | ग्राहक स्वतः plan घेऊ शकतो |

Keys कधीही chat मध्ये किंवा GitHub वर टाकू नका. त्या फक्त `backend/.env` मध्ये राहतात.

## भाग 3. सर्व 41 screens

**चालते**: खरा data, save होतो. **तयार**: बनले आणि नकली Meta server वर तपासले; Meta app जोडल्यावर चालेल. **अर्धवट**: save होते, पण message जात नाही. **नमुना**: screen दिसते, data खोटा आहे आणि तिथे तशी सूचना असते. **नाही**: बनलेले नाही.

| # | Reach मधील screen | GrowthikOS | काय बाकी |
|-|-|-|-|
| 1 | Dashboard | **चालते** | पाठवल्याचे आकडे WhatsApp जोडल्यावर |
| 2 | Team Inbox | **तयार** | Meta app. नंतर: फोटो उघडणे, chat दुसऱ्याला देणे |
| 3 | Quick Replies | **तयार** | Meta app. Inbox मध्ये यादीतून निवडता येते |
| 4 | All Contacts | **चालते** | Import, export, संमती. स्वतंत्र नोंदी एकत्र करणे नाही |
| 5 | Customer Groups | **चालते** | |
| 6 | Attributes | नाही | स्वतःचे रकाने |
| 7 | Smart Forms | नाही | Form बनवणे |
| 8 | Broadcasts | **तयार** | Meta app. नंतर: खर्चाचा अंदाज |
| 9 | Email Manager | अर्धवट | पाठवणे बाकी |
| 10 | Email Settings | नमुना | ग्राहकाचे domain जोडणे |
| 11 | Email Templates | अर्धवट | पाठवणे बाकी |
| 12 | Email Workflows | नमुना | Automation engine |
| 13 | Template Library | **तयार** | Meta app. नंतर: फोटो आणि video चे templates |
| 14 | Workflows | नमुना | Automation engine |
| 15 | Sequences | नाही | Automation engine |
| 16 | Pipeline | **चालते** | |
| 17 | Tasks | **चालते** | दुसऱ्याला काम देणे |
| 18 | Keywords | **तयार** | Meta app |
| 19 | Queue | नाही | रांग आत चालते, तिची screen बाकी |
| 20 | Social Calendar | नाही | Meta परवानगी |
| 21 | AI Content Planner | नाही | AI key |
| 22 | Connections | अर्धवट | WhatsApp तयार, Facebook आणि Instagram बाकी |
| 23 | Media Library | नाही | File storage |
| 24 | Ads: Campaigns | नाही | Meta ads परवानगी |
| 25 | Ads: Audiences | नाही | Meta ads परवानगी |
| 26 | Ads: Lead cost | नाही | Ads आणि CRM एकत्र |
| 27 | Ads: Reports | नाही | Meta ads परवानगी |
| 28 | Ads: Rules | नाही | Ads जोडल्यावर |
| 29 | Ads: Tracking | नाही | [Module 04](modules/04-tracking.md) |
| 30 | Ads: Settings | नाही | Ads जोडल्यावर |
| 31 | Analytics | अर्धवट | 14 दिवसांचा chart आहे, सविस्तर बाकी |
| 32 | Transaction Report | नाही | Meta चा खर्च दाखवणे |
| 33 | Campaign Report | **चालते** | CSV download आहे; आकडे पाठवणे सुरू झाल्यावर |
| 34 | WhatsApp Template Report | नाही | Report बनवणे |
| 35 | Agent Performance | नाही | Chat दुसऱ्याला देणे बनल्यावर |
| 36 | Cart Reminders Report | नाही | Shop जोडणी |
| 37 | CTWA Ads Report | नाही | Ads आणि WhatsApp |
| 38 | Email Report | नाही | Email पाठवणे. सध्या फक्त नमुना |
| 39 | Users | **चालते** | |
| 40 | Roles | **चालते** | |
| 41 | Activity Logs | **चालते** | |

## भाग 4. पुढचा क्रम

1. **Meta app आणि खरी चाचणी:** [पायऱ्या](07-whatsapp-connection.md). यामुळे 2, 3, 8, 13 आणि 18 चालू होतील.
2. **Automation:** workflows आणि sequences (12, 14, 15).
3. **Email पाठवणे** (9, 10, 11, 38).
4. **Social आणि ads** (20 ते 30, 37).
5. **Forms, attributes, बाकी reports.**

सविस्तर तांत्रिक माहिती: [WhatsApp](modules/06-whatsapp.md), [CRM](modules/05-crm-and-leads.md), [Automation](modules/08-automation.md), [Email](modules/07-email-and-sms.md).
