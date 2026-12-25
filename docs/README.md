# GrowthikOS documents

हे folder म्हणजे संपूर्ण platform चा नकाशा आहे. आधी `00` वाचा, मग हवा तो module उघडा.

| File | त्यात काय आहे |
|-|-|
| [00-modules-list.md](00-modules-list.md) | सर्व modules ची नावे आणि उपयोग, एकाच ठिकाणी |
| [01-platform-flow.md](01-platform-flow.md) | User कुठून येतो, कोणत्या page वर काय दिसते, पूर्ण flow |
| [02-competitors.md](02-competitors.md) | Competitors काय देतात, काय दाखवतात, आपण काय घ्यायचे |
| [03-integrations-and-mcp.md](03-integrations-and-mcp.md) | Google, Meta, Microsoft, MCP, search engines |
| [04-speed-and-data.md](04-speed-and-data.md) | 2 ते 5 सेकंदांत report कसा उघडेल, data बरोबर कसा राहील |
| [05-build-plan.md](05-build-plan.md) | कोणता module आधी, limits, खर्च, तुमचे निर्णय |
| [06-reach-check-and-setup.md](06-reach-check-and-setup.md) | Reach च्या 41 screens शी तुलना, आणि ग्राहकासाठी सोपा setup |
| [07-whatsapp-connection.md](07-whatsapp-connection.md) | Meta app बनवून WhatsApp सुरू करण्याच्या पायऱ्या |
| [email-setup-guide.md](email-setup-guide.md) | Gmail ने website चे emails सुरू करणे. दुसऱ्या website साठीही वापरता येते |
| [tools/](tools/README.md) | तुमच्या bookmarks मधील सर्व marketing tools आणि ती येथे कशी बनवायची |
| [modules/](modules/) | प्रत्येक module चा वेगळा, code करण्यासाठी तयार document |
| [ROADMAP.md](ROADMAP.md) | आज प्रत्यक्ष काय चालते आणि काय बाकी आहे |

Module documents मध्ये वरचा सारांश मराठीत आहे. खालचा तांत्रिक भाग सोप्या इंग्रजीत आहे, म्हणजे कोणताही developer किंवा AI tool तो थेट वापरू शकेल.

## Words used in every module document

- **Built**: works today. **Partly**: some screens work. **New**: nothing exists yet.
- **Right**: a permission from `backend/app/core/permissions.py`. A right marked *(new)* must be added there first.
- **Job**: work done in the background by Celery, never while the person waits.
- Every table with customer data has `org_id` and, where a client matters, `workspace_id`. Another organization's data answers 404.
- Targets are goals to test against. They are not results.

## Word files

हीच सर्व documents Word मध्ये `docs/word` folder मध्ये आहेत. `GrowthikOS-Complete.docx` मध्ये सर्व एकत्र आहे. बदल नेहमी `.md` file मध्ये करा आणि मग `python3 docs/build_word.py` चालवा.
