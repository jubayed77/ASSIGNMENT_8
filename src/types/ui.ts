/**
 * Types for the shadcn-generated `src/components/ui/*` (Base UI based).
 *
 * The generated components ship their own prop types inline; these aliases
 * re-export them from `@/types`. `modules.ts` additionally exposes every ui
 * file's exports, so `ComponentProps<typeof X>` always works.
 */
import type { ComponentProps } from "react";
import type { Badge } from "@/components/ui/badge";
import type { Button } from "@/components/ui/button";
import type { Card } from "@/components/ui/card";
import type { CarouselApi } from "@/components/ui/carousel";
import type { Input } from "@/components/ui/input";
import type { Label } from "@/components/ui/label";
import type { Separator } from "@/components/ui/separator";
import type { Textarea } from "@/components/ui/textarea";

/** Shape of the decorative fallback artwork for a book without a cover. */
export type CoverArtShape = "circle" | "bars";

/** `CarouselApi` from `@/components/ui/carousel`. */
export type { CarouselApi };

export type BadgeProps = ComponentProps<typeof Badge>;
export type ButtonProps = ComponentProps<typeof Button>;
export type CardProps = ComponentProps<typeof Card>;
export type InputProps = ComponentProps<typeof Input>;
export type LabelProps = ComponentProps<typeof Label>;
export type SeparatorProps = ComponentProps<typeof Separator>;
export type TextareaProps = ComponentProps<typeof Textarea>;
