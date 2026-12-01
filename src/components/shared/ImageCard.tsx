import Image from "next/image";

import { cn } from "@/lib/utils";

type ImageCardProps = {
    /** Image URL (local path or absolute URL). */
    src: string;
    /** Accessible description for the image. */
    alt: string;
    /** Responsive `sizes` hint for the optimized image. */
    sizes?: string;
    /** Classes applied to the image element. */
    className?: string;
    /** Keep the caller's positioning; `fill` requires a positioned parent. */
    priority?: boolean;
    /** Hide the image if it fails to load. Defaults to true. */
    hideOnError?: boolean;
};

/**
 * Shared image card — always renders Next.js `<Image>` (never a plain `<img>`).
 * Fills its positioned parent (`relative` + explicit size/aspect) and crops with
 * `object-cover`. Reuse everywhere instead of re-writing image markup per file.
 */
export default function ImageCard({
    src,
    alt,
    sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw",
    className,
    priority = false,
    hideOnError = true,
}: ImageCardProps) {
    return (
        <Image
            src={src}
            alt={alt}
            fill
            sizes={sizes}
            priority={priority}
            className={cn("object-cover", className)}
            onError={
                hideOnError
                    ? (event) => {
                          event.currentTarget.style.display = "none";
                      }
                    : undefined
            }
        />
    );
}
