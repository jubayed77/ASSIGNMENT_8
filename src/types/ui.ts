
import type { ComponentProps } from "react";
import type { Badge } from "@/components/ui/badge";
import type { Button } from "@/components/ui/button";
import type { Card } from "@/components/ui/card";
import type { CarouselApi } from "@/components/ui/carousel";
import type { Input } from "@/components/ui/input";
import type { Label } from "@/components/ui/label";
import type { Separator } from "@/components/ui/separator";
import type { Textarea } from "@/components/ui/textarea";

export type CoverArtShape = "circle" | "bars";

export type { CarouselApi };

export type BadgeProps = ComponentProps<typeof Badge>;
export type ButtonProps = ComponentProps<typeof Button>;
export type CardProps = ComponentProps<typeof Card>;
export type InputProps = ComponentProps<typeof Input>;
export type LabelProps = ComponentProps<typeof Label>;
export type SeparatorProps = ComponentProps<typeof Separator>;
export type TextareaProps = ComponentProps<typeof Textarea>;
