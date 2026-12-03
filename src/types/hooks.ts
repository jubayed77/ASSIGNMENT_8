
import type { ReactNode } from "react";
import type { loadHighlighter } from "@/lib/highlighter";

export type UseIsMobile = () => boolean;

export type HighlightedLine = ReactNode;

export type UseHighlightedCode = (
    value: string,
    language: string
) => HighlightedLine[];

export type HighlighterInstance = NonNullable<
    Awaited<ReturnType<typeof loadHighlighter>>
>;

export type HighlightedResult = ReturnType<HighlighterInstance["highlight"]>;
