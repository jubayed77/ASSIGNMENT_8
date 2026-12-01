/**
 * Types for every hook under `src/hooks`.
 */
import type { ReactNode } from "react";
import type { loadHighlighter } from "@/lib/highlighter";

/** `src/hooks/use-mobile.ts`. */
export type UseIsMobile = () => boolean;

/** `src/hooks/use-highlighted-code.ts`. */
export type HighlightedLine = ReactNode;

/** `src/hooks/use-highlighted-code.ts`. */
export type UseHighlightedCode = (
    value: string,
    language: string
) => HighlightedLine[];

/** Instance returned by `loadHighlighter`, or `null` for unknown languages. */
export type HighlighterInstance = NonNullable<
    Awaited<ReturnType<typeof loadHighlighter>>
>;

/** `highlight(...)` result on a `HighlighterInstance`. */
export type HighlightedResult = ReturnType<HighlighterInstance["highlight"]>;
