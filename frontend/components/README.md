# Components

**Purpose:**
This directory contains all reusable UI components for the application.

## Folder Structure

```text
components/
  site/        public website: sections, demos, movement (motion.tsx), building blocks (kit.tsx)
  marketing/   header, footer, product and industry page templates, company section
  auth/        sign-up form
  dashboard/   screens behind the login
  shared/      used by the website and the dashboard
  ui/          buttons, inputs, dialogs
```

**What belongs here:**

- Buttons, inputs, dialogs, cards, typography components.
- Layout components (headers, footers, sidebars).
- Domain-agnostic visual components.
- Route-specific composed components when they are split into a clear feature
  folder, such as `site`.

**What should never be placed here:**

- Business logic or state management (use hooks/store).
- Data fetching (use services/hooks).

**Naming conventions:**

- PascalCase for component files (e.g., `Button.tsx`).
- `index.ts` for exporting components.
- Page folders should expose a single entrypoint through `index.ts`.
- Split large pages into `sections/` for server-rendered content and
  `interactive/` for client components.
- Keep copy, navigation items, cards, and repeated arrays in `data.ts`.

**Best practices:**

- Keep components pure and presentational where possible.
- Use the `ui/` subdirectory for base atomic components.
- Add `"use client"` only to components that need state, effects, browser APIs,
  or event handlers.
