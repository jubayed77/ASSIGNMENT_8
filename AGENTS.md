<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project shape

- Single-package Next.js 16 App Router app (Turbopack, React 19, TS strict) — a small book library. All source lives under `src/`; no monorepo, no tests, no CI, no formatter.
- `src/app/` currently holds only `layout.tsx`, `page.tsx`, `globals.css` plus **empty** route folders: `add-Books/`, `delete-Books/`, `login/`, `signin/`. They are untracked scaffolding; a folder named `add-Books` serves the case-sensitive URL `/add-Books`, so links must match exactly.
- Entry: `src/app/layout.tsx` → `src/app/page.tsx`. Feature components in `src/components/<area>/<Name>.tsx` (e.g. `home/navbar/NabBar.tsx`), shared shadcn primitives in `src/components/ui/`.

## Commands

- `npm run dev` — dev server.
- `npm run lint` — ESLint flat config (`eslint-config-next`). React Compiler-era rules are on: e.g. calling `setState` directly in `useEffect` fails `react-hooks/set-state-in-effect`; fix it, don't disable it (read state from an external store, or mutate the DOM instead).
- `npx tsc --noEmit` — fast standalone typecheck.
- `npm run build` — compiles and typechecks; it does **not** lint.
- Before finishing: `npm run lint` → `npx tsc --noEmit` → `npm run build`. There is no test command — don't invent one.

## UI stack (easy to get wrong)

- shadcn style is `base-nova` (`components.json`): generated `src/components/ui/*` use **Base UI (`@base-ui/react`)**, not Radix. Don't paste Radix snippets into them.
- Tailwind CSS **v4**, no `tailwind.config` — theme and variants are CSS-first in `src/app/globals.css` (`@custom-variant dark`, `body`/heading font rules). CSS runs through the `@tailwindcss/turbopack` loader rule in `next.config.ts`; don't add a config file.
- Class merging uses the **`cn` package** (not clsx + tailwind-merge). App code imports `import { cn } from "@/lib/utils"`; generated ui components import `from "cn"` directly. Both are correct — leave them alone.
- Fonts are wired in `src/app/layout.tsx`: `--font-heading` Playfair Display (auto-applied to `h1`–`h6`, so headings are serif by default), `--font-body` Inter (body), `--font-sans` Geist. Don't add font classes just to override this, and don't use the heading font for UI/logo text.
- Icons: `lucide-react`.

## Other gotchas

- Layouts use Next's generated route types: `RootLayout({ children }: LayoutProps<"/">)` — keep that helper instead of typing children as `React.ReactNode`.
- `mongodb@7` is installed but there is **no DB code yet** and `.env` is empty; any data layer you add needs `MONGODB_URI` supplied before it can work.
- `"use client"` is required for anything touching `usePathname`, hooks, or browser APIs (the navbar's active-link + theme toggle do).
- Working tree has all changes uncommitted on `master` (single initial commit) — commit your own work with the `AGENTS.md` block intact rather than reverting it.
