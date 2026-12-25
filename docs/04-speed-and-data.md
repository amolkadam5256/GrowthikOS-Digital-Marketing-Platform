# वेग आणि बरोबर data

## 1. ध्येय

| काम | ध्येय | कसे |
|-|-|-|
| Page उघडणे | 2.5 सेकंदांत मुख्य भाग ([Google ची "good" मर्यादा](https://web.dev/articles/defining-core-web-vitals-thresholds)) | कमी JavaScript, लहान images |
| साठवलेला report उघडणे | 2 सेकंदांत | आधीच मोजलेले आकडे |
| Report refresh | लगेच जुना data, 5 सेकंदांत नवीन, provider ने वेळेत उत्तर दिल्यास | Background job |
| Click ला प्रतिसाद | 200 ms | Screen आधी बदलते, मग server |
| साठवलेल्या data चा API | 95% वेळा 300 ms | Index, cache |
| एका page चा SEO audit | 5 सेकंदांत पहिले निकाल | HTML आधी, वेग तपासणी नंतर |
| 100 pages चा audit | background मध्ये, प्रगती दिसते | Queue |

**स्पष्ट मर्यादा:** Google, Meta किंवा ग्राहकाची website किती वेळात उत्तर देईल हे आपल्या हातात नाही. म्हणून "प्रत्येक नवीन data 5 सेकंदांत" असे वचन देता येत नाही. वचन असे द्या: **साठवलेला report 2 सेकंदांत दिसेल, आणि तो किती वाजताचा आहे हे लिहिलेले असेल.**

## 2. रचना

```mermaid
flowchart LR
  P[Google, Meta, website] -->|Celery job| R[(Raw rows)]
  R --> D[(Daily tables)]
  D --> C[Redis cache]
  C --> A[FastAPI]
  A --> B[Browser]
  B -->|Refresh| Q[Queue]
  Q --> P
```

- Celery ची सुरुवात (`backend/app/workers/celery_app.py`) आहे, पण एकही job नाही. Redis settings मध्ये आहे, पण cache साठी वापरात नाही.
- Page कधीही Google किंवा Meta ची वाट पाहत नाही. तो फक्त आपला database वाचतो.

## 3. Refresh दाबल्यावर

1. `POST /api/v1/sync/{source}` लगेच `202` आणि `job_id` देतो.
2. त्याच source चा job चालू असेल तर तोच `job_id` परत मिळतो. दोन वेळा काम होत नाही.
3. जुना report दिसत राहतो, वर "नवीन data येत आहे".
4. Browser `GET /api/v1/jobs/{id}` दर 2 सेकंदांनी विचारतो.
5. पूर्ण झाल्यावर फक्त बदललेले आकडे update होतात.
6. चुकल्यास जुना data राहतो, कारण आणि "पुन्हा प्रयत्न करा" दिसते.

## 4. Data बरोबर राहण्यासाठी

- प्रत्येक आकड्याजवळ source, तारीख, timezone आणि शेवटचा sync.
- प्रत्येक रोजच्या table मध्ये `org_id + account + date + entity` unique. त्यामुळे दोनदा sync झाला तरी आकडे दुप्पट होत नाहीत.
- Google आणि Meta जुने conversions नंतर बदलतात. म्हणून रोज मागील 30 दिवस पुन्हा आणा.
- पैसे `Decimal` मध्ये आणि currency सोबत. `float` वापरू नका.
- Google Ads आणि Meta चे conversions एकत्र जोडून "एकूण विक्री" दाखवू नका; एकच विक्री दोघेही मोजतात. खरी विक्री CRM मधून घ्या.
- रोज एक job आपली बेरीज provider च्या बेरजेशी तुलना करतो. फरक ठरलेल्या मर्यादेपेक्षा जास्त असेल तर screen वर इशारा.

## 5. Code चे नियम

- यादीत 50 ओळी; पुढच्या cursor ने. कधीही सर्व rows आणू नका.
- `org_id` ने सुरू होणारे indexes. 200 ms पेक्षा हळू query log करा.
- Charts, editor आणि AI chat गरज पडल्यावरच load.
- Cache key मध्ये नेहमी `org_id` आणि user चे rights. नाहीतर एका ग्राहकाचा data दुसऱ्याला दिसेल.
- Browser मध्ये खासगी data साठी `Cache-Control: private, no-store`. Images, fonts, JS साठी वर्षभर cache.
- Logout झाल्यावर browser मधील सर्व साठवलेला data काढा.
- Jobs: वेळमर्यादा, 3 प्रयत्न, वाढते अंतर, आणि सतत चुकणाऱ्या jobs ची वेगळी यादी.

## 6. कसे मोजायचे

प्रत्येक module "पूर्ण" म्हणण्याआधी: 1 लाख contacts, 90 दिवसांचा ad data, एकावेळी 50 users असा चाचणी data घ्या आणि वरील table मधील प्रत्येक ओळ मोजा. निकाल त्या module च्या document मध्ये लिहा.
