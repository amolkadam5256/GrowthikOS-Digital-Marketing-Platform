# Connections, API आणि MCP

## 1. API आणि MCP मध्ये फरक

- **API:** dashboard, reports आणि रोजचा sync यासाठी. जलद आणि स्वस्त, data आपल्याकडे साठतो.
- **MCP:** AI assistant ला प्रश्न विचारण्यासाठी आणि बदल सुचवण्यासाठी.
- Dashboard थेट MCP वर बांधू नका. प्रत्येक page उघडताना Google किंवा Meta ची वाट पाहावी लागेल.
- ग्राहक provider च्या स्वतःच्या consent page वरून खाते जोडतो. आपण password कधीही मागत नाही.
- फक्त अधिकृत MCP वापरा. अनोळखी server ला ग्राहकांची ad खाती दिसतील.

## 2. मुख्य connections

| Service | API | अधिकृत MCP | आपण काय आणतो |
|-|-|-|-|
| Google Ads | Google Ads API | [आहे](https://developers.google.com/google-ads/api/docs/developer-toolkit/mcp-server): वाचणे आणि काही बदल, "आधी सुचवा मग मान्य करा" पद्धतीने | Campaigns, खर्च, search terms, conversions |
| GA4 | Data API, Admin API | [आहे](https://developers.google.com/analytics/devguides/MCP): Google च्या guide नुसार फक्त वाचणे | Users, sources, conversions |
| Search Console | Search Console API | अधिकृत MCP सापडला नाही | Queries, clicks, index स्थिती |
| Merchant Center | Merchant API | [आहे, Alpha](https://developers.google.com/merchant/api/guides/agentic-tools/merchant-data-mcp) | Products, नाकारण्याची कारणे |
| Google Business Profile | Business Profile APIs (Google ची मान्यता लागते, तपासा) | तपासलेले नाही | Reviews, posts, calls |
| PageSpeed | [PageSpeed API](https://developers.google.com/speed/docs/insights/v5/get-started) | तपासलेले नाही | वेग, Lighthouse गुण |
| Meta Ads | Marketing API | [आहे](https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-overview): reports, ad बनवणे, catalog, A/B test | Campaigns, leads, creatives |
| Instagram, Facebook posts | [Content Publishing](https://developers.facebook.com/documentation/instagram-platform/content-publishing) | तपासलेले नाही | Posts, comments |
| WhatsApp | Cloud API | तपासलेले नाही | Messages, templates |
| Microsoft Clarity | Data export API | [आहे](https://clarity.microsoft.com/blog/introducing-the-microsoft-clarity-mcp-server-a-smarter-way-to-fetch-analytics-with-ai/) | Heatmaps, rage clicks |
| Microsoft Ads | Microsoft Advertising API | [page आहे](https://about.ads.microsoft.com/en/solutions/technology/mcp-server); सुरू आहे की waitlist याबद्दल स्रोत वेगवेगळे | Bing campaigns |
| Bing Webmaster | IndexNow आणि webmaster tools | सापडला नाही | Indexing, AI citations |

"Microsoft Analytics" म्हणजे येथे Clarity. दुसरे product अपेक्षित असेल तर सांगा.

## 3. महत्त्वाचे बदल आणि limits

- **Content API for Shopping बंद झाली:** [18 ऑगस्ट 2026](https://developers.google.com/shopping-content/guides/sunset). फक्त नवीन Merchant API वापरा.
- **Google Ads access:** Explorer 2,880 आणि Basic 15,000 operations रोज; मोठ्या वापरासाठी Standard लागते ([access levels](https://developers.google.com/google-ads/api/docs/api-policy/access-levels)). Developer token सप्टेंबर 2026 मध्ये बंद होऊन access Google Cloud project ला जोडल्याचे Google च्या guide च्या एका आवृत्तीत आहे; अर्ज करताना खात्री करा.
- **Search Console:** URL तपासणी प्रति site रोज 2,000 आणि मिनिटाला 600 ([limits](https://developers.google.com/webmaster-tools/limits)).
- **Instagram:** Meta च्या pages वर 24 तासांत 100 आणि 50 असे दोन्ही आकडे आहेत. म्हणून code मध्ये आकडा लिहू नका; `content_publishing_limit` विचारा.
- **WhatsApp:** 1 ऑक्टोबर 2026 पासून service messages ला देखील पैसे, महिन्याला पहिले 1,000 मोफत ([Meta](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)). बातम्यांनुसार भारतात marketing ₹0.8631 आणि इतर ₹0.115, GST वेगळा. 1 जानेवारी 2027 ला दर पुन्हा बदलत आहेत. दर database मध्ये ठेवा, code मध्ये नाही.

## 4. भारतातील search engines

| Search engine | भारतातील वाटा | आपण काय करायचे |
|-|-|-|
| Google | अंदाजे 96 ते 98% | पहिले प्राधान्य: Search Console, Ads, Merchant, Business Profile |
| Bing | अंदाजे 1.1 ते 1.2%; desktop वर सुमारे 3% | Webmaster Tools, IndexNow, Microsoft Ads |
| Yahoo | अंदाजे 0.4% | वेगळा module नको |
| DuckDuckGo | अंदाजे 0.3 ते 0.6% | वेगळा module नको |

स्रोत: [StatCounter India](https://gs.statcounter.com/search-engine-market-share/all/india), जून ते सप्टेंबर 2026. यात ChatGPT, Gemini, Perplexity सारखी AI search येत नाही; त्यासाठी [module 14](modules/14-ai-search.md). Meta हे search engine नाही, ad platform आहे.

## 5. Website जोडणी

| Website | पद्धत | काय बदलता येते |
|-|-|-|
| WordPress | [REST API](https://developer.wordpress.org/rest-api/reference/media/) आणि Application Password | Alt text, नवीन image, pages |
| Shopify | [`fileUpdate`](https://shopify.dev/docs/api/admin-graphql/latest/mutations/fileUpdate) | Alt text, image, filename |
| स्वतःचा code | GitHub App, pull request | Images, meta tags, schema |
| इतर | तयार files आणि सूचना download | हाताने लावणे |

## 6. प्रत्येक connection साठी नियम

AI ने connections चा data वापरून सल्ला कसा द्यायचा: [tools/12](tools/12-ai-feedback-and-connections.md).

1. कमीत कमी परवानगी मागा; आधी फक्त वाचणे.
2. Tokens encrypt करून server वर. Browser, URL किंवा log मध्ये कधीच नाही.
3. Screen वर स्थिती: Connected, Expired, Error, शेवटचा sync, Disconnect.
4. Disconnect केल्यावर token रद्द करा आणि data ठेवायचा की काढायचा ते विचारा.
5. Google आणि Meta दोन्ही app review मागतात. Privacy policy, demo video आणि verified domain लागतील. हा अर्ज लवकर सुरू करा.
6. नवीन service `frontend/next.config.ts` मधील content policy आणि `frontend/lib/integrations.ts` मध्ये जोडा.
