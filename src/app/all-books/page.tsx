"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

type Book = {
    _id?: string;
    id?: string;
    title?: string;
    author?: string;
    category?: string;
    genre?: string;
    imageUrl?: string;
    image?: string;
    description?: string;
    copies?: number | string;
    userName?: string;
    userEmail?: string;
    added_by?: string;
};

const API_URL = `${process.env.NEXT_PUBLIC_SERVER_URI}/all-books`;

const FILTERS = ["All", "Fiction", "Science", "History", "Kids", "Others"] as const;
type Filter = (typeof FILTERS)[number];

/** Maps a book's category onto one of the filter pills shown above the grid. */
const filterOf = (category?: string): Filter => {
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

const skeletonKeys = ["s1", "s2", "s3", "s4", "s5", "s6"];

function CoverArt({ shape, title, ink }: { shape: string; title: string; ink: string }) {

    
    return (
        <>
            <p className={cn("relative z-10 p-4 text-[17px] leading-tight font-bold sm:text-lg", ink)}>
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

export default function AllBooksPage() {
    const [books, setBooks] = useState<Book[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);
    const [active, setActive] = useState<Filter>("All");

    useEffect(() => {
        let cancelled = false;

        const loadBooks = async () => {
            try {
                const res = await fetch(API_URL, { cache: "no-store" });
                if (!res.ok) throw new Error(`Request failed: ${res.status}`);

                const data: unknown = await res.json();
                if (cancelled) return;

                setBooks(Array.isArray(data) ? (data as Book[]) : []);
                setHasError(false);
            } catch {
                if (!cancelled) setHasError(true);
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        };

        void loadBooks();

        return () => {
            cancelled = true;
        };
    }, []);

    const visibleBooks = useMemo(
        () =>
            active === "All"
                ? books
                : books.filter((book) => filterOf(book.genre ?? book.category) === active),
        [books, active]
    );

    return (
        <main className="flex-1 bg-white px-4 py-12 md:py-16 dark:bg-slate-950">
            <div className="mx-auto w-full max-w-6xl">
                {/* Page header */}
                <p className="text-sm font-medium text-[#3B4EF5]">The whole shelf</p>
                <h1 className="mt-1.5 text-4xl font-bold tracking-tight text-slate-900 md:text-5xl dark:text-white">
                    All Books
                </h1>
                <p className="mt-2 text-base text-slate-500 dark:text-slate-400">
                    Every book our readers have added.
                </p>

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
                    {isLoading ? (
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {skeletonKeys.map((key) => (
                                <div
                                    key={key}
                                    className="rounded-2xl border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                                >
                                    <div className="aspect-[4/3] animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
                                    <div className="space-y-2 px-1.5 pt-4 pb-2">
                                        <div className="h-5 w-20 animate-pulse rounded-full bg-slate-100 dark:bg-slate-800" />
                                        <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                                        <div className="h-3 w-1/3 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                                        <div className="h-10 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : hasError ? (
                        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
                            <p className="text-base font-semibold text-slate-900 dark:text-white">
                                Could not load the shelf
                            </p>
                            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                                Make sure the API server is running on port 8000, then reload this page.
                            </p>
                            <button
                                type="button"
                                onClick={() => window.location.reload()}
                                className="mt-5 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
                            >
                                Try again
                            </button>
                        </div>
                    ) : visibleBooks.length === 0 ? (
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
                                                // eslint-disable-next-line @next/next/no-img-element -- readers paste arbitrary cover URLs
                                                <img
                                                    src={cover}
                                                    alt={`Cover of ${title}`}
                                                    loading="lazy"
                                                    className="absolute inset-0 size-full object-cover"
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
            </div>
        </main>
    );
}
