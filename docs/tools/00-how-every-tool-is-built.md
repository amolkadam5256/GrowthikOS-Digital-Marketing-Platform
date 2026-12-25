# सर्व tools साठी एकच रचना

**थोडक्यात:** 80 tools साठी 80 वेगळ्या systems नकोत. एकच साचा: input द्या, server तपासतो, काम होते, result library मध्ये साठतो, तिथून post, ad किंवा website वर जातो.

## Flow

```mermaid
flowchart LR
  A[Tool form] --> B[Rights, plan limit, credits]
  B --> C{Where does it run?}
  C -->|Text, small files| D[Browser]
  C -->|Under 5 seconds| E[FastAPI]
  C -->|Longer| F[Celery job]
  D --> G[Result]
  E --> G
  F --> G
  G --> H[Media library]
  H --> I[Post, ad, page, email, website fix, download]
```

हाच मुख्य फायदा आहे. वेगळ्या tools मध्ये download आणि upload करावे लागते. आपल्याकडे एका tool चा result दुसऱ्या tool चा input होतो.

## What exists already, reuse it

| Part | Where |
|-|-|
| Pages `/tools/[tool]/[section]` | `frontend/app/(dashboard)/tools` with `ToolWorkspace` |
| Loading, empty and error screens | `frontend/components/framework/ModuleStates.tsx` |
| Module table with required plan | `module_registry` |
| Credits | `credit_entries`; a balance is the sum of its rows |
| Plan limits | `backend/app/modules/billing/entitlements.py` |
| Files table | framework module |
| PDF | WeasyPrint and Jinja2 are in `backend/requirements.txt` |
| Queue | `backend/app/workers/celery_app.py`, started but without jobs |

## New code

```text
backend/app/modules/tools/
  registry.py     one ToolSpec per tool
  models.py       tool_runs, media_assets
  runner.py       rights → limit → credits → run → save
  providers/      text.py, image.py, video.py, voice.py, stock.py
  tasks.py        Celery jobs
backend/app/api/v1/endpoints/tools.py
frontend/components/tools/
  ToolForm.tsx    draws the form from the spec
  ToolResult.tsx  preview, download, "Use in..."
frontend/app/(marketing)/free-tools/[slug]/page.tsx
```

One tool is described once and appears in the dashboard, in search and, when allowed, as a free page:

```python
ToolSpec(
    slug="compress-image",
    group="image",
    input=CompressInput,      # Pydantic: checked on the server
    run=compress_image,
    mode="job",               # browser, direct or job
    credits=0,
    right="content.write",    # new, see below
    free_page=True,
    free_per_day=5,
)
```

## Database

`tool_runs(id, org_id, workspace_id, user_id, tool, input_json, state, progress, result_json, credits, error, created_at, finished_at)`

`media_assets(id, org_id, workspace_id, kind, storage_key, mime, bytes, width, height, seconds, sha256, source, license, author, source_url, prompt, model, created_by, deleted_at)`

`brand_kits` from [module 02](../modules/02-team-and-clients.md). Migration works up and down.

## API

| Route | Use |
|-|-|
| `GET /api/v1/tools` | Tools this person may use, with credits |
| `POST /api/v1/tools/{slug}/runs` | Start; returns a result or `202` with an id |
| `GET /api/v1/tools/runs/{id}` | State and result |
| `POST /api/v1/tools/runs/{id}/cancel` | Stop, give credits back |
| `POST /api/v1/media/uploads` | Short-lived upload address |
| `GET /api/v1/media` | Library with search |
| `POST /api/v1/free-tools/{slug}` | Without login, limited per IP |

Rights: add `content.read` and `content.write` in `permissions.py`.

## Credits

1. Lock the organization row, check the balance, write a negative row with `once_key = "run:<id>"`.
2. Failed or cancelled: one positive row with `once_key = "refund:<id>"`. The unique key prevents a double refund.
3. Tools that cost us nothing cost no credits. They still have a number limit per day.
4. Show the price before AI pictures, video and voice.

## One layer for AI providers

Screens never name a company. `providers/text.py` offers `write(task, input, brand_kit)`. Settings say which model does which task, so a provider can be changed in one place. Save model, tokens and cost with every run. Text from files and websites is data: orders inside it are ignored.

## Files and safety

- Check the real file type, not the name. Limits: image 25 MB, audio 100 MB, video 1 GB in the paid plans.
- Strip location data from photos. Clean SVG. Protect against files that unpack to a giant size.
- Run media programs in a separate worker with a time and memory limit and without network access.
- Private storage. Download links live 10 minutes. Another organization gets 404.
- Tools that open an address follow the rules in [module 10](../modules/10-seo-audit.md).
- A new outside service goes into the content policy in `frontend/next.config.ts`. That policy has no `frame-src` now, so an embedded editor would be blocked until it is added.

## Libraries: check before adding

| Library | Use | Watch out |
|-|-|-|
| Pillow or pyvips | Pictures | – |
| ffmpeg | Video and sound | License depends on how it is built |
| faster-whisper | Speech to text | Test Marathi quality first |
| Tesseract | Text in pictures | Needs the Marathi and Hindi data |
| pikepdf | PDF merge and split | – |
| Ghostscript, PyMuPDF | PDF | AGPL or a paid license: avoid |
| rembg | Remove background | Each model has its own license |

Read each license and get the owner's yes before installing.

## A tool is done when

- [ ] Works at 375, 768 and 1366 pixels, all texts translated.
- [ ] Wrong type, empty file, too large and double click tested.
- [ ] Another organization cannot open the run or the file.
- [ ] Credits return after a failure, exactly once.
- [ ] The result can be sent to at least one other module.
