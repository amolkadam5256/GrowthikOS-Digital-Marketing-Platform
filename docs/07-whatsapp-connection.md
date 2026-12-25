# WhatsApp जोडणी: Meta app कसा बनवायचा

**थोडक्यात:** आपल्या बाजूचा code तयार आहे. आता तुम्ही एकदाच एक Meta app बनवायचा, चार माहिती `backend/.env` मध्ये टाकायची आणि एक पत्ता Meta मध्ये द्यायचा. त्यानंतर प्रत्येक ग्राहक स्वतःचा नंबर **WhatsApp → Settings** मध्ये जोडतो.

**खरी स्थिती (25 डिसेंबर 2026):** पाठवणे, घेणे, templates आणि broadcast हे सर्व आपल्या संगणकावरील नकली Meta server सोबत तपासले आहे. खऱ्या Meta सोबत अजून तपासलेले नाही, कारण app अजून नाही. "Connect with Meta" हे एका click चे बटण अजून तपासता आलेले नाही, कारण त्याला HTTPS लागते.

Meta च्या screens वरची नावे बदलू शकतात. नाव वेगळे दिसले तर जवळचे नाव शोधा.

## आधी काय तयार ठेवायचे

| काय | कशासाठी |
|-|-|
| Facebook login, two-step चालू | App चा मालक |
| Business चे नाव, पत्ता, फोन, website, कागदपत्रे | Business verification |
| Live website, HTTPS सह | Webhook आणि ग्राहकांची जोडणी |
| Privacy policy चा पत्ता | App Live करण्यासाठी |
| एक फोन नंबर | स्वतःची चाचणी. तो नंबर आधीच साध्या WhatsApp वर चालू असेल तर जोडण्याआधी Meta ची सूचना वाचा |

## पायरी 1. App बनवा

1. [developers.facebook.com/apps](https://developers.facebook.com/apps) उघडा → **Create app**.
2. Use case मध्ये **WhatsApp** निवडा आणि तुमचा business portfolio जोडा.
3. **App settings → Basic** मध्ये logo, category आणि privacy policy चा पत्ता भरा.
4. त्याच page वर **App ID** आणि **App secret** मिळतात.

## पायरी 2. माहिती `backend/.env` मध्ये टाका

| नाव | काय टाकायचे |
|-|-|
| `META_APP_ID` | पायरी 1 मधील App ID |
| `META_APP_SECRET` | पायरी 1 मधील App secret |
| `WHATSAPP_VERIFY_TOKEN` | स्वतः बनवलेला लांब, कोणालाही न कळणारा मजकूर |
| `WHATSAPP_CONFIG_ID` | पायरी 5 मध्ये मिळेल. तोपर्यंत रिकामे ठेवा |

लांब मजकूर बनवण्यासाठी:

```bash
python3 -c "import secrets; print(secrets.token_urlsafe(32))"
```

पहिल्या तिन्ही भरल्या की जोडणी सुरू होते. मग backend पुन्हा सुरू करा.

- App secret कधीही chat, email किंवा GitHub वर टाकू नका.
- `.env` मधील `SECRET_KEY` नंतर बदलू नका. बदलली तर सर्व ग्राहकांना नंबर पुन्हा जोडावा लागेल.

## पायरी 3. Webhook द्या

Webhook म्हणजे ग्राहकाचा message आला की Meta आपल्याला कळवते तो पत्ता.

1. App मध्ये **WhatsApp → Configuration** उघडा.
2. **Callback URL:** `https://तुमचा-API-पत्ता/api/v1/whatsapp/webhook`
3. **Verify token:** `WHATSAPP_VERIFY_TOKEN` मध्ये टाकलेला तोच मजकूर.
4. **Verify and save** दाबा.
5. खालील fields साठी **Subscribe** करा:

| Field | त्याने काय कळते |
|-|-|
| `messages` | आलेले messages, आणि पाठवलेला पोहोचला की वाचला |
| `message_template_status_update` | Template मंजूर किंवा नाकारला |
| `message_template_quality_update` | Template ची गुणवत्ता |
| `template_category_update` | Meta ने category बदलली |
| `phone_number_quality_update` | नंबरची गुणवत्ता आणि मर्यादा |
| `account_update` | खाते थांबवले किंवा बदलले |
| `user_preferences` | ग्राहकाने ऑफर बंद केल्या |

`localhost` चालत नाही. Meta ला internet वरून पोहोचता येईल असा HTTPS पत्ता लागतो.

## पायरी 4. स्वतःच्या नंबरवर चाचणी

App Review च्या आधीही हे करता येते.

1. App मध्ये **WhatsApp → API setup** उघडा. तिथे **WhatsApp Business account ID** आणि **Phone number ID** दिसतात.
2. Access token घ्या. तिथला तात्पुरता token लवकर संपतो. कायमच्या वापरासाठी **Business settings → System users** मध्ये token बनवा आणि `whatsapp_business_messaging`, `whatsapp_business_management` या दोन परवानग्या द्या.
3. GrowthikOS मध्ये **WhatsApp → Settings → स्वतः माहिती भरून जोडा** उघडा आणि तिन्ही गोष्टी टाका.
4. PIN मागितला तर 6 अंकी PIN टाका आणि जपून ठेवा. आपण तो save करत नाही.
5. दुसऱ्या फोनवरून त्या नंबरला "Hello" पाठवा. तो **Inbox** मध्ये दिसला पाहिजे.
6. Inbox मधून उत्तर द्या. ते फोनवर आले आणि "वाचले" दिसले की मुख्य जोडणी चालते.
7. **Templates** मध्ये एक template बनवा → **Meta ला पाठवा**. मंजूर झाल्यावर फक्त स्वतःला एक broadcast पाठवा.

## पायरी 5. ग्राहकांसाठी एका click चे बटण

Business verification आणि App Review नंतर.

1. **Business verification** पूर्ण करा.
2. **App Review** मध्ये `whatsapp_business_messaging` आणि `whatsapp_business_management` मागा. दोन videos लागतात: एक message पाठवताना, एक template बनवताना.
3. App मध्ये **Facebook Login for Business** जोडा. **Settings** मध्ये हे चालू ठेवा: Client OAuth login, Web OAuth login, Enforce HTTPS, Embedded Browser OAuth Login, Strict Mode, Login with the JavaScript SDK.
4. **Allowed domains** मध्ये आपल्या website चा HTTPS पत्ता टाका.
5. **Configurations** मध्ये "WhatsApp Embedded Signup Configuration With 60 Expiration Token" या नमुन्यातून configuration बनवा. त्याचा ID `WHATSAPP_CONFIG_ID` मध्ये टाका.
6. App **Live** करा. काही webhooks Live शिवाय येत नाहीत.

त्यानंतर ग्राहकाला Settings मध्ये **Meta ने जोडा** हे बटण दिसते. या बटणाने मिळणारा token सुमारे 60 दिवसांत संपतो. तेव्हा screen तसे सांगते आणि ग्राहकाने पुन्हा जोडायचे.

## ग्राहकाने काय करायचे

1. **WhatsApp → Settings** → नंबर जोडा. हे फक्त मालक किंवा admin करू शकतो.
2. **WhatsApp Manager** मध्ये स्वतःचे card जोडा. Meta चे पैसे त्या card मधून जातात, आपल्याकडून नाही.
3. Contacts मध्ये फक्त होकार दिलेले लोक घाला.
4. Template बनवा → Meta ला पाठवा → मंजुरी आली की Broadcast.

## नियम, जे software स्वतः पाळते

| नियम | आपण काय करतो |
|-|-|
| ग्राहकाने लिहिल्यापासून 24 तासच मोकळे उत्तर देता येते | नंतर फक्त मंजूर template निवडता येतो |
| होकार नसलेल्याला ऑफर नाही | तो broadcast मधून आपोआप वगळला जातो |
| "STOP", "बंद", "थांबवा" लिहिले | लगेच थांबते. फक्त तीच व्यक्ती "START" लिहून पुन्हा सुरू करू शकते |
| Plan मधील messages संपले | Broadcast सुरू होत नाही |
| सुरुवातीचे बरेच messages गेले नाहीत | Broadcast स्वतः थांबतो आणि कारण सांगतो |
| Meta कडून उत्तर आले नाही | तोच message दुसऱ्यांदा कधीच आपोआप जात नाही |

## अडचण आली तर

| काय दिसते | काय करायचे |
|-|-|
| "Growthik Media ने आधी जोडणी सुरू करायला हवी" | पहिल्या तीन माहिती `.env` मध्ये आहेत का पाहा, backend पुन्हा सुरू करा |
| Webhook verify होत नाही | पत्ता HTTPS आहे का, आणि verify token अगदी सारखा आहे का पाहा |
| Message जातो, पण आलेला दिसत नाही | `messages` field ला Subscribe केले का, आणि app Live आहे का पाहा |
| "Token आमच्या app चा नाही" | Token याच Meta app मधून बनवा |
| "Meta ला पैसे घेता आले नाहीत" | WhatsApp Manager मध्ये card तपासा |

## अजून बनलेले नाही

- आलेला फोटो, video किंवा file उघडणे. सध्या फक्त "फोटो आला" असे दिसते.
- फोटो, video किंवा बदलणाऱ्या link च्या बटणाचे templates पाठवणे.
- ग्राहकाला "आम्ही वाचले" ची खूण पाठवणे, आणि chat एखाद्या कर्मचाऱ्याला देण्याचे बटण.
- Meta चा खर्च रुपयांत दाखवणे.

## Developer साठी

- Sending runs inside the API process. For a busy server set `WHATSAPP_SENDER_IN_API=false` and run `python -m app.workers.whatsapp_sender` as its own program. Rows are locked, so several senders never send the same message twice.
- Code: `backend/app/integrations/meta.py` (calls), `backend/app/modules/whatsapp/channel.py` (rules), `incoming.py` (webhook), `backend/app/workers/whatsapp_sender.py` (queue). Tests: `backend/tests/integration/test_whatsapp.py`.
- Official pages: [Embedded Signup](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/overview), [Tech Provider](https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/get-started-for-tech-providers), [error codes](https://developers.facebook.com/documentation/business-messaging/whatsapp/support/error-codes).
