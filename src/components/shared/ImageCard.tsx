"use client";

import type { SyntheticEvent } from "react";
import Image from "next/image";

import { cn } from "@/lib/utils";

import type { ImageCardProps } from "@/types";

export default function ImageCard({
  src,
  alt,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw",
  className,
  priority = false,
  hideOnError = true,
}: ImageCardProps) {

  const handleError = (event: SyntheticEvent<HTMLImageElement>) => {
    event.currentTarget.style.display = "none";
  };

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={cn("object-cover", className)}
      onError={hideOnError ? handleError : undefined}
    />
  );
}
