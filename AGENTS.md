<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project shape

- Single-package Next.js 16 App Router app (Turbopack, React 19, TS strict, everything under `src/`) — a small book library ("BookNook"). No tests, no CI, no formatter. Branch is `main`.
- Routes in `src/app/`: `/`, `/add-Books`, `/all-books` (+`[id]`), `/login`, `/signup`, `/my-books`, `/my-borrows`, `/profile`, plus `/api/auth/[...all]` and `/api/books`(+`[id]`). Feature components in `src/components/<area>/<Name>.tsx` (e.g. `home/navbar/NabBar.tsx` — note the filename); shared shadcn primitives in `src/components/ui/`. `src/components/home/profile/page.tsx` is the navbar user-menu component, **not** a route.
- Folder is `add-Books` (capital B) — URLs are case-sensitive; links must match exactly.
- `src/proxy.ts` is Next 16's middleware (there is no `middleware.ts`): it redirects unauthenticated users on `/add-Books`, `/my-books`, `/all-books`, `/my-borrows`, `/profile` to `/login`. New protected routes must be added to its matcher.

## Commands

- Before finishing: `npm run lint` → `npx tsc --noEmit` → `npm run build`. All three currently pass; `build` typechecks but does **not** lint. There is no test command — don't invent one.
- `npm run dev` — dev server. React Compiler is on (`reactCompiler: true`), so `react-hooks/set-state-in-effect` is a hard **error**: derive loading state or read an external store instead of `setState` directly in `useEffect`.

## Two data backends (easy to confuse)

- **External Express API** at `NEXT_PUBLIC_SERVER_URI` (separate repo): public shelf `/all-books`, `/new-arrivals`, `/popular-books`, borrow/return, and `POST /add-book` — `src/app/add-Books/page.tsx` calls that external `/add-book` with a Bearer JWT from `getTokenFormClient`, *not* our `/api/books`. `src/lib/books.ts` has cached server-side fetch helpers for this API, but pages currently fetch it client-side directly.
- **Own MongoDB** (`BookLibrary` DB, collection `allBook` — the same collection the external API writes): local `/api/books` routes → `src/lib/books-store.ts` → `src/lib/db.ts` (lazy client, so `next build` works without a live DB). `my-books` lists/edits/deletes through these.
- A book belongs to a user by **email match** (normalized), not a userId — see `src/lib/user-identity.ts` (`isSameUser`); name snapshot/username do **not** need to match, field aliases like `added_by`, `name`/`userName`, `email`/`userEmail`/`added_email` are intentional, and a `""` field doesn't shadow a populated alias.

## Auth / env

- better-auth: server `src/lib/auth.ts` (Mongo adapter + JWT plugin + Google social + email/password), client `src/lib/auth-client.ts`, route handler `src/app/api/auth/[...all]`. Server components/actions get the user via `getCurrentIdentity()` in `src/lib/session.ts`.
- `.env` exists (gitignored) with `MONGODB_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_SERVER_URI`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. The README's `GITHUB_CLIENT_*` example is wrong — the code uses Google. `db.ts` also accepts `MONGODB_URI` / `MONGODB_DB`.
- Token helpers are named `getTokenForm{Server,Client}.ts` ("Form", not "From") — imports depend on the exact filename.

## UI stack (easy to get wrong)

- shadcn style is `base-nova` (`components.json`): generated `src/components/ui/*` use **Base UI (`@base-ui/react`)**, not Radix. Don't paste Radix snippets into them.
- Tailwind CSS **v4**, no `tailwind.config` — theme and variants are CSS-first in `src/app/globals.css` (`@custom-variant dark`, `body`/heading font rules). CSS runs through the `@tailwindcss/turbopack` loader rule in `next.config.ts`; don't add a config file.
- Class merging uses the **`cn` package** (not clsx + tailwind-merge). App code imports `import { cn } from "@/lib/utils"`; generated ui components import `from "cn"` directly. Both are correct — leave them alone.
- Fonts are wired in `src/app/layout.tsx`: `--font-heading` Playfair Display (auto-applied to `h1`–`h6`, so headings are serif by default), `--font-body` Inter, `--font-sans` Geist. Don't add font classes just to override this, and don't use the heading font for UI/logo text.
- Icons: `lucide-react`. `next.config.ts` allows **all** remote http(s) images (covers are arbitrary reader-pasted URLs).

## Other gotchas

- Layouts use Next's generated route types: `RootLayout({ children }: LayoutProps<"/">)` — import `LayoutProps` from `@/types`; keep that helper instead of typing children as `React.ReactNode`.
- `"use client"` is required for anything touching `usePathname`, hooks, or browser APIs (most pages here are client components).
- The `<!-- BEGIN:nextjs-agent-rules -->` block above is regenerated by `next dev`; keep it committed rather than reverting it. Work may be uncommitted on `main` when you start — don't discard unrelated changes.

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, from this file's directory run `npx --no-install next internal agent-feedback-instructions` once without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
