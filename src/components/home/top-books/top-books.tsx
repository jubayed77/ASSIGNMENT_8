"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import ImageCard from "@/components/shared/ImageCard";
import type { Book, BookCardTone } from "@/types";

const POPULAR_URL = `${process.env.NEXT_PUBLIC_SERVER_URI}/popular-books`;

/** Card tones echo the flat category tiles from the design. Rank 1 is the accent card. */
const tones: BookCardTone[] = [
  {
    card: "bg-[#2F44F5] text-white",
    soft: "bg-white/15 text-white",
    muted: "text-blue-100",
    decor: "bg-white/10",
  },
  {
    card: "bg-[#C9CBFA] text-[#1E2270]",
    soft: "bg-white/45 text-[#1E2270]",
    muted: "text-[#3A3F86]",
    decor: "bg-white/30",
  },
  {
    card: "bg-[#F9C6A5] text-[#7A3A12]",
    soft: "bg-white/40 text-[#7A3A12]",
    muted: "text-[#8C4A20]",
    decor: "bg-white/30",
  },
  {
    card: "bg-[#A9E5C7] text-[#0E3D2C]",
    soft: "bg-white/45 text-[#0E3D2C]",
    muted: "text-[#1F5C46]",
    decor: "bg-white/35",
  },
  {
    card: "bg-[#FBD95B] text-[#4A3A0B]",
    soft: "bg-white/40 text-[#4A3A0B]",
    muted: "text-[#6B5714]",
    decor: "bg-white/30",
  },
  {
    card: "bg-[#F7B7D2] text-[#5E1235]",
    soft: "bg-white/40 text-[#5E1235]",
    muted: "text-[#7D2B50]",
    decor: "bg-white/30",
  },
] as const;

const skeletonKeys = ["s1", "s2", "s3", "s4", "s5", "s6"];

const borrowLabel = (count: number) =>
  count > 0 ? `${count} ${count === 1 ? "borrow" : "borrows"}` : "New arrival";

export default function TopBooks() {
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadBooks = async () => {
      try {
        const res = await fetch(POPULAR_URL, { cache: "no-store" });
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);

        const data: unknown = await res.json();
        if (cancelled) return;

        setBooks(Array.isArray(data) ? (data as Book[]).slice(0, 6) : []);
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

  return (
    <section
      aria-labelledby="top-books-heading"
      className="w-full bg-white px-4 py-12 sm:px-6 md:py-16 lg:px-10 dark:bg-slate-950"
    >
      <div className="mx-auto w-full max-w-[1240px]">
        {/* Section header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-[#3B4EF5] dark:text-[#a9b4ff]">
              Most borrowed
            </p>
            <h2
              id="top-books-heading"
              style={{ fontFamily: "var(--font-body), Inter, sans-serif" }}
              className="mt-1 text-[34px] leading-none font-extrabold tracking-[-0.035em] text-[#131B3F] sm:text-[40px] dark:text-white"
            >
              Top Books
            </h2>
            <p className="mt-2.5 text-sm text-slate-500 dark:text-slate-400">
              The six titles readers borrow the most.
            </p>
          </div>

          <Link
            href="/all-books"
            className="inline-flex h-10 w-fit shrink-0 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            See All Books
          </Link>
        </div>

        {/* Books */}
        <div className="mt-8">
          {isLoading ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
              {skeletonKeys.map((key) => (
                <div
                  key={key}
                  className="min-h-[196px] animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800"
                />
              ))}
            </div>
          ) : hasError ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-12 text-center dark:border-slate-800 dark:bg-slate-900">
              <p className="text-base font-semibold text-[#131B3F] dark:text-white">
                Could not load top books
              </p>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                Make sure the API server is running on port 8000, then reload
                this page.
              </p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-5 rounded-lg bg-[#131B3F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#202A55] dark:bg-white dark:text-[#131B3F] dark:hover:bg-slate-200"
              >
                Try again
              </button>
            </div>
          ) : books.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-12 text-center dark:border-slate-800 dark:bg-slate-900">
              <p className="text-base font-semibold text-[#131B3F] dark:text-white">
                No favourites yet
              </p>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                Once readers start borrowing, the most-loved books will show up
                here.
              </p>
              <Link
                href="/add-Books"
                className="mt-5 inline-flex rounded-lg bg-[#131B3F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#202A55] dark:bg-white dark:text-[#131B3F] dark:hover:bg-slate-200"
              >
                Add a book
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
              {books.map((book, index) => {
                const tone = tones[index % tones.length];
                const title = book.title?.trim() || "Untitled";
                const author = book.author?.trim() || "Unknown author";
                const category =
                  book.genre?.trim() || book.category?.trim() || "Others";
                const bookId = book._id ?? book.id ?? String(index);
                const borrowCount = Number(book.borrowCount) || 0;
                const cover = book.imageUrl?.trim() || book.image?.trim() || "";

                return (
                  <Link
                    key={bookId}
                    href={`/all-books/${bookId}`}
                    aria-label={`${title} by ${author} — ${borrowLabel(borrowCount)}`}
                    className={cn(
                      "group relative flex min-h-[196px] flex-col overflow-hidden rounded-2xl p-4 transition duration-200 hover:-translate-y-1 hover:shadow-[0_16px_32px_-20px_rgba(15,23,42,0.55)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B4EF5] sm:p-5",
                      tone.card
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "pointer-events-none absolute -right-10 -bottom-12 size-32 rounded-full transition-transform duration-300 group-hover:scale-110",
                        tone.decor
                      )}
                    />

                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                          tone.soft
                        )}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={cn(
                          "truncate rounded-full px-2.5 py-1 text-[10px] font-semibold",
                          tone.soft
                        )}
                      >
                        {borrowLabel(borrowCount)}
                      </span>
                    </div>

                    <div className="relative z-10 mt-auto pt-4">
                      <p
                        className={cn(
                          "mb-2 text-[10px] font-semibold tracking-[0.12em] uppercase",
                          tone.muted
                        )}
                      >
                        {category}
                      </p>
                      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-black/10">
                        {cover ? (
                          <ImageCard
                            src={cover}
                            alt={`Cover of ${title}`}
                            sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 17vw"
                          />
                        ) : (
                          <span
                            aria-hidden="true"
                            className="flex size-full items-center justify-center"
                          >
                            <BookOpen className="size-8 opacity-40" />
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
