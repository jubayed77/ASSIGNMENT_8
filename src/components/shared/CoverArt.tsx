import { cn } from "@/lib/utils";

type CoverArtProps = {
    shape: string;
    title: string;
    ink: string;
};

/**
 * Decorative flat artwork shown when a book has no cover image of its own.
 * (Previously duplicated in `all-books` and `new-arrivals`.)
 */
export default function CoverArt({ shape, title, ink }: CoverArtProps) {
    return (
        <>
            <p
                aria-hidden="true"
                className={cn(
                    "relative z-10 p-4 text-[17px] leading-tight font-bold sm:p-4 sm:text-lg",
                    ink
                )}
            >
                {title}
            </p>

            {shape === "bars" ? (
                <div
                    aria-hidden="true"
                    className="absolute right-4 bottom-0 left-auto flex items-end gap-1.5"
                >
                    {[30, 55, 80, 100].map((height) => (
                        <span
                            key={height}
                            style={{ height: `${height}%` }}
                            className="w-3 rounded-t-sm bg-black/15 sm:w-3.5"
                        />
                    ))}
                </div>
            ) : (
                <div
                    aria-hidden="true"
                    className="absolute -right-10 -bottom-12 size-32 rounded-full bg-white/25 sm:size-40"
                />
            )}
        </>
    );
}
