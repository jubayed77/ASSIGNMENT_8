"use client";

import { useMemo, useState } from "react";

import Link from "next/link";

import CoverArt from "@/components/shared/CoverArt";
import ImageCard from "@/components/shared/ImageCard";
import { Button } from "@/components/ui/button";

import { cn } from "@/lib/utils";

import type { Book, BookFilter } from "@/types";

const FILTERS: readonly BookFilter[] = [
  "All",
  "Fiction",
  "Science Fiction",
  "Science",
  "History",
  "Kids",
  "Self-help",
  "Others",
];

const covers = [
  { cover: "bg-[#3B4EF5]", ink: "text-white", shape: "circle" },
  { cover: "bg-[#F9C49B]", ink: "text-[#7A3A12]", shape: "bars" },
  { cover: "bg-[#A6E3C6]", ink: "text-[#0E3D2C]", shape: "circle" },
  { cover: "bg-[#FBD24D]", ink: "text-[#4A3A0B]", shape: "circle" },
  { cover: "bg-[#171A2E]", ink: "text-white", shape: "bars" },
  { cover: "bg-[#C9CBFA]", ink: "text-[#1E2270]", shape: "circle" },
] as const;

const filterOf = (category?: string): BookFilter => {
  switch ((category ?? "").trim().toLowerCase()) {
    case "fiction":
      return "Fiction";
    case "science fiction":
      return "Science Fiction";
    case "science":
      return "Science";
    case "history":
      return "History";
    case "children":
    case "kids":
    case "kid":
      return "Kids";
    case "self-help":
      return "Self-help";
    default:
      return "Others";
  }
};

type AllBooksGridProps = {
  books: Book[];
  initialCategory?: string;
};

function initialFilter(category = ""): BookFilter {
  const normalized = category.trim().toLowerCase();
  if (normalized === "all" || normalized === "") return "All";
  return FILTERS.find((filter) => filter.toLowerCase() === normalized) ?? filterOf(category);
}

export default function AllBooksGrid({ books, initialCategory = "" }: AllBooksGridProps) {
  const [active, setActive] = useState<BookFilter>(() => initialFilter(initialCategory));

  const visibleBooks = useMemo(
    () =>
      active === "All"
        ? books
        : books.filter((book) => filterOf(book.genre?.trim() || book.category) === active),
    [books, active]
  );

  return (
    <>

      <div
        role="group"
        aria-label="Filter books by category"
        className="mt-7 flex flex-wrap gap-2"
      >
        {FILTERS.map((filter) => {
          const isActive = active === filter;
          return (
            <Button
              key={filter}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActive(filter)}
              className={cn(
                "inline-flex min-h-11 items-center rounded-full px-4 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              )}
            >
              {filter}
            </Button>
          );
        })}
      </div>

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
                  className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 transition-shadow hover:shadow-[0_12px_30px_-18px_rgba(15,23,42,0.45)] dark:border-slate-800 dark:bg-slate-900"
                >

                  <Link
                    href={detailsHref}
                    aria-label={`View details for ${title}`}
                    className={cn(
                      "relative block aspect-[4/3] overflow-hidden rounded-xl",
                      art.cover
                    )}
                  >
                    <CoverArt shape={art.shape} title={title} ink={art.ink} />
                    {cover ? (
                      <ImageCard src={cover} alt={`Cover of ${title}`} className="z-20" />
                    ) : null}
                  </Link>

                  <div className="flex flex-1 flex-col px-1.5 pt-3.5 pb-1.5">
                    <span className="inline-flex w-fit items-center rounded-full bg-[#EEF1FE] px-2.5 py-1 text-[11px] font-medium text-[#3B56F5] dark:bg-[#2f44f5]/15 dark:text-[#a9b4ff]">
                      {category}
                    </span>

                    <h2 className="mt-2.5 text-[15px] leading-snug font-semibold text-[#131B3F] font-[family-name:var(--font-body)] dark:text-white">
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

                    <div className="mt-auto pt-3">
                      <Link
                        href={detailsHref}
                        className="flex h-11 w-full items-center justify-center rounded-lg bg-[#131B3F] text-[13px] font-semibold text-white transition-colors hover:bg-[#202A55] dark:bg-white dark:text-[#131B3F] dark:hover:bg-slate-200"
                      >
                        View Details
                      </Link>
                    </div>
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
