/**
 * Central type package for everything in `src`.
 *
 * - `app.ts` — Next.js App Router types for every page/layout/route in `src/app`
 * - `book.ts` — book-library domain types (`Book`, `BorrowRecord`, …)
 * - `components.ts` — props/shapes for every component in `src/components`
 * - `ui.ts` — shadcn `src/components/ui/*` prop re-exports
 * - `hooks.ts` — types for every hook in `src/hooks`
 * - `lib.ts` — types for every module in `src/lib`
 * - `modules.ts` — `typeof import(...)` type for every file in `src`
 */
export * from "./app";
export * from "./book";
export * from "./components";
export * from "./hooks";
export * from "./lib";
export * from "./modules";
export * from "./ui";
