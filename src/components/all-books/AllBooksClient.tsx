"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { UserRound } from "lucide-react";
import { cn } from "@/lib/utils";
import CoverArt from "@/components/shared/CoverArt";
import ImageCard from "@/components/shared/ImageCard";
import type { AllBooksClientProps, BookFilter } from "@/types";

const FILTERS: readonly BookFilter[] = ["All", "Fiction", "Science", "History", "Kids", "Others"];

/** Maps a book's category onto one of the filter pills shown above the grid. */
const filterOf = (category?: string): BookFilter => {
    switch ((category ?? "").trim().toLowerCase()) {
        case "fiction":
            return "Fiction";
        case "science":
            return "Science";
        case "history":
            return "History";
        case "children":
        case "kids":
        case "kid":
            return "Kids";
        default:
            return "Others";
    }
};

/** Flat artwork used when a book has no cover image of its own. */
const covers = [
    { cover: "bg-[#3B4EF5]", ink: "text-white", shape: "circle" },
    { cover: "bg-[#F9C49B]", ink: "text-[#7A3A12]", shape: "bars" },
    { cover: "bg-[#A6E3C6]", ink: "text-[#0E3D2C]", shape: "circle" },
    { cover: "bg-[#FBD24D]", ink: "text-[#4A3A0B]", shape: "circle" },
    { cover: "bg-[#171A2E]", ink: "text-white", shape: "bars" },
    { cover: "bg-[#C9CBFA]", ink: "text-[#1E2270]", shape: "circle" },
] as const;

/** Filterable book grid. Data is fetched + cached on the server and passed in. */
export default function AllBooksClient({ books }: AllBooksClientProps) {
    const [active, setActive] = useState<BookFilter>("All");

    const visibleBooks = useMemo(
        () =>
            active === "All"
                ? books
                : books.filter((book) => filterOf(book.genre ?? book.category) === active),
        [books, active]
    );

    return (
        <>
            {/* Category pills */}
            <div
                role="group"
                aria-label="Filter books by category"
                className="mt-7 flex flex-wrap gap-2"
            >
                {FILTERS.map((filter) => {
                    const isActive = active === filter;
                    return (
                        <button
                            key={filter}
                            type="button"
                            aria-pressed={isActive}
                            onClick={() => setActive(filter)}
                            className={cn(
                                "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                                isActive
                                    ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900"
                                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                            )}
                        >
                            {filter}
                        </button>
                    );
                })}
            </div>

            {/* Results */}
            <div className="mt-8">
                {visibleBooks.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
                        <p className="text-base font-semibold text-slate-900 dark:text-white">
                            No books here yet
                        </p>
                        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                            {active === "All"
                                ? "Be the first — add a book to the shelf."
                                : `Nothing in ${active} yet. Try another category.`}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {visibleBooks.map((book, index) => {
                            const art = covers[index % covers.length];
                            const title = book.title?.trim() || "Untitled";
                            const bookId = book._id ?? book.id ?? String(index);
                            const cover = book.imageUrl?.trim() || book.image?.trim() || "";
                            const category = book.genre?.trim() || book.category?.trim() || "Others";
                            const detailsHref = `/all-books/${bookId}`;

                            return (
                                <article
                                    key={bookId}
                                    className="flex flex-col rounded-2xl border border-slate-200 bg-white p-2.5 transition-shadow hover:shadow-[0_12px_30px_-18px_rgba(15,23,42,0.45)] dark:border-slate-800 dark:bg-slate-900"
                                >
                                    {/* Cover — the whole cover links to the details page */}
                                    <Link
                                        href={detailsHref}
                                        aria-label={`View details for ${title}`}
                                        className={cn(
                                            "relative block aspect-[4/3] overflow-hidden rounded-xl",
                                            cover ? "" : art.cover
                                        )}
                                    >
                                        {cover ? (
                                            <ImageCard
                                                src={cover}
                                                alt={`Cover of ${title}`}
                                            />
                                        ) : (
                                            <CoverArt
                                                shape={art.shape}
                                                title={title}
                                                ink={art.ink}
                                            />
                                        )}
                                    </Link>

                                    {/* Meta */}
                                    <div className="flex flex-1 flex-col px-1.5 pt-3.5 pb-1.5">
                                        <span className="inline-flex w-fit items-center rounded-full bg-[#EEF1FE] px-2.5 py-1 text-[11px] font-medium text-[#3B56F5] dark:bg-[#2f44f5]/15 dark:text-[#a9b4ff]">
                                            {category}
                                        </span>

                                        <h2 className="mt-2.5 text-[15px] leading-snug font-semibold text-slate-900 dark:text-white">
                                            <Link
                                                href={detailsHref}
                                                className="hover:underline hover:underline-offset-2"
                                            >
                                                {title}
                                            </Link>
                                        </h2>
                                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                            by {book.author?.trim() || "Unknown author"}
                                        </p>
                                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
                                            <UserRound className="size-3.5 shrink-0" aria-hidden="true" />
                                            <span className="truncate">
                                                Added by{" "}
                                                <span className="font-medium text-slate-500 dark:text-slate-400">
                                                    {book.userName?.trim() ||
                                                        book.added_by?.trim() ||
                                                        "BookNook reader"}
                                                </span>
                                            </span>
                                        </p>

                                        <Link
                                            href={detailsHref}
                                            className="mt-auto flex h-10 w-full items-center justify-center rounded-lg bg-slate-900 text-sm font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
                                        >
                                            View Details
                                        </Link>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </div>
        </>
    );
}
