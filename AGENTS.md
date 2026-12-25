<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# GrowthikOS development rules

GrowthikOS is a marketing workspace sold by Growthik Media, meant for `os.growthikmedia.com`. What is built, what is missing and what comes next: [docs/ROADMAP.md](docs/ROADMAP.md). Read it before adding a feature.

## Where things go

- `frontend/app`: pages only. `(marketing)` is public, `(auth)` is sign-in, `(dashboard)` needs a login.
- `frontend/components/<area>`: UI. `frontend/services`: every call to the backend goes through `api.ts`. `frontend/lib`: plain data (`company.ts` contacts, `pricing.ts` plans, `site.ts` address and structured data, `faq.ts`).
- `backend/app/api/v1/endpoints`: routes. `backend/app/modules/<name>`: models, schemas, crud. `backend/app/core/permissions.py`: every right. `backend/app/modules/billing/entitlements.py`: every plan limit.
- A database change always comes with an Alembic migration that works up and down.

## Security

- The server decides. Hiding a button is not protection.
- Every organization route uses `require_org("<right>")`; every Growthik staff route uses a platform right. Another organization's data answers 404, never 403.
- Every new thing a plan counts (people, devices, workspaces, messages) is checked in `entitlements.py`, inside the same transaction and with the row locked.
- No plan is "unlimited". Every limit is a number.
- Login lives in httpOnly cookies. Never put a token in localStorage, a URL or a log.
- Secrets live only in `backend/.env` and `frontend/.env.local`. The GitHub repository is public: scan changes before every commit.
- New links and addresses from people use the `WebAddress` or `Link` type, so `javascript:` cannot get in.
- A new outside service must be added to the content policy in `frontend/next.config.ts`.

## Design

- Dashboard: dark only, brand red `#d90b1c`, Geist font, tokens from `frontend/app/globals.css`.
- Colors are those of growthikmedia.com and the Growthik logo: red `#d90b1c`, light red `#f22e52`, dark red `#9f0a16`, black `#0d0d0d`, ink `#111827`, gray `#979da6`, light gray `#f2f2f2`, white. No blue, purple or orange. Green and amber only mean "worked" and "warning". Logos of other companies may keep their own color on the integrations.
- Public website and login: white, light gray, black and red sections. Put `site`, `site-mist`, `site-dark` or `site-red` (from `frontend/app/site.css`) on a section and every color inside follows. Never write a color in a component when a token exists. Charts use `--primary`, `--contrast` and `--neutral`. Headings use Bricolage Grotesque, text uses Geist. No other colors or fonts.
- Website sections are built from `components/site`: `kit.tsx` (bands, headings, buttons), `motion.tsx` (all movement).
- Movement on the website: AOS (`<Reveal>`) for appearing, GSAP (`useScene`, `<Drift>`) for scroll scenes, Framer Motion for answers to a click or a pointer. One element belongs to one of the three. Everything stands still with `prefers-reduced-motion`.
- A demo on the website carries the "Sample data" or "Example" label.
- Icons from Lucide. Social media and sign-in services are shown as icons without a written name, with `BrandIcon` and an `aria-label`. Other company logos only from `simple-icons`, on the integrations. Reuse `components/ui` and `components/shared` before writing something new.
- Every screen must work at 375, 768 and 1366 pixels wide, without sideways scrolling.
- Illustrations: one style in the whole product, from the sources in the roadmap.

## Languages

- Write every text in English in the code. `frontend/public/i18n/<lang>.json` holds the translation, `{0}` stands for a changing part. The page is translated in the browser by `components/providers/Translator.tsx`.
- After changing a text run `npm run translations`: it lists what is missing. It must say "complete" before the change is done.
- Texts that stay English (brand names, code) go in `frontend/i18n/keep-english.json`. Names and text written by people get `translate="no"`.
- A language appears in the menu only when it is complete: add it to `fullLocales` in `frontend/i18n/config.ts`.

## Honesty

- No invented customers, numbers, reviews or certificates. Unconfirmed claims stay behind `SHOW_UNCONFIRMED_CLAIMS`.
- A feature that does not work yet is marked "Soon" on the pricing page, or its screen is listed in `SampleDataNotice.tsx`. Remove the mark in the same change that makes it work.

## Before saying "done"

Backend, from `backend/` (needs a Postgres database only for tests, it is emptied):

```bash
TEST_DATABASE_URL=postgresql+asyncpg://USER@127.0.0.1:PORT/TEST_DB venv/bin/python -m pytest -q
```

Frontend, from `frontend/`:

```bash
npx tsc --noEmit && npx eslint app components lib services store && npx next build
```

Then open the changed screen in a browser. A change to login, rights, seats or payments also needs a test that tries to break it, in `backend/tests/integration/test_security.py`.
