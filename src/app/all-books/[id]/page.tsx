
import { Suspense } from "react";
import Link from "next/link";

import ImageCard from "@/components/shared/ImageCard";
import BookBorrowPanel from "@/components/all-books/BookBorrowPanel";
import ReloadButton from "@/components/shared/ReloadButton";

import { getBookById, getBorrowsForEmail } from "@/lib/books";
import { getCurrentIdentity } from "@/lib/session";

import type { Book, BookDetailsPageProps, BorrowRecord } from "@/types";

export const dynamic = "force-dynamic";

const toNumber = (value: number | string | undefined): number | null => {
  if (value === undefined || value === null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

function BookDetailsSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:gap-14">
      <div className="rounded-[28px] bg-[#EDEFFE] p-4 dark:bg-[#1E2348]">
        <div className="aspect-[3/4] animate-pulse rounded-2xl bg-[#A6E6C6]/70 dark:bg-[#A6E6C6]/20" />
      </div>
      <div>
        <div className="h-5 w-20 animate-pulse rounded-full bg-slate-100 dark:bg-slate-800" />
        <div className="mt-4 h-12 w-4/5 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
        <div className="mt-4 h-5 w-40 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
        <div className="mt-6 h-4 w-full max-w-xl animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
        <div className="mt-2.5 h-4 w-3/4 max-w-lg animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
        <div className="mt-7 h-28 w-full max-w-xl animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:gap-3">
          <div className="h-12 w-full animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800 sm:w-44" />
          <div className="h-12 w-full animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800 sm:w-44" />
        </div>
      </div>
    </div>
  );
}

function BookLoadError() {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
      <p className="text-base font-semibold text-slate-900 dark:text-white">
        Could not load this book
      </p>
      <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
        Make sure the API server is running on port 8000, then reload this page.
      </p>
      <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <ReloadButton className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 sm:w-auto dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200" />
        <Link
          href="/all-books"
          className="inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50 sm:w-auto dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
        >
          Back to all books
        </Link>
      </div>
    </div>
  );
}

function BookNotFound() {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
      <p className="text-base font-semibold text-slate-900 dark:text-white">
        Book not found
      </p>
      <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
        This book may have been removed from the shelf.
      </p>
      <Link
        href="/all-books"
        className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 sm:w-auto dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
      >
        Back to all books
      </Link>
    </div>
  );
}

async function BookDetailsContent({ id }: { id: string }) {
  const identity = await getCurrentIdentity();

  let book: Book | null = null;
  try {
    book = await getBookById(id);
  } catch {
    return <BookLoadError />;
  }

  if (!book) {
    return <BookNotFound />;
  }

  // Borrow records are keyed by MongoDB `_id`, not the slug/route parameter.
  const bookId = String(book._id || book.id || id);

  let borrow: BorrowRecord | null = null;
  if (identity?.email) {
    try {
      const records = await getBorrowsForEmail(
        identity.email.trim().toLowerCase()
      );
      borrow =
        records.find(
          (item) => String(item.bookId) === bookId && item.returned !== true
        ) ?? null;
    } catch {

      borrow = null;
    }
  }

  const title = book.title?.trim() || "Untitled";
  const author = book.author?.trim() || "Unknown author";
  const category = book.genre?.trim() || book.category?.trim() || "Others";
  const cover = book.imageUrl?.trim() || book.image?.trim() || "";
  const year = toNumber(book.year);

  const description =
    book.description?.trim() ||
    [
      category !== "Others" ? `A ${category} title` : "A BookNook shelf title",
      year !== null ? `first published in ${year}` : "",
    ]
      .filter(Boolean)
      .join(" ") + ".";

  const user = identity
    ? { name: identity.name, email: identity.email }
    : null;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:gap-14">

      <div className="self-start rounded-[28px] bg-[#EDEFFE] p-4 lg:sticky lg:top-24 dark:bg-[#1E2348]">
        <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-[#A6E6C6]">
          {cover ? (
            <ImageCard
              src={cover}
              alt={`Cover of ${title}`}
              sizes="(max-width: 1024px) 100vw, 380px"
            />
          ) : (
            <>
              <p className="relative z-10 p-5 text-xl leading-tight font-bold break-words text-slate-900 sm:text-2xl">
                {title}
              </p>
              <span
                aria-hidden="true"
                className="absolute -right-14 -bottom-20 size-56 rounded-full bg-[#7ECBA6] sm:size-64"
              />
            </>
          )}
        </div>
      </div>

      <div className="min-w-0">
        <span className="inline-flex w-fit items-center rounded-full bg-[#EEF1FE] px-3 py-1.5 text-sm font-medium text-[#3B4EF5] dark:bg-[#2f44f5]/15 dark:text-[#a9b4ff]">
          {category}
        </span>

        <h1 className="mt-4 text-[2rem] leading-[1.08] font-extrabold tracking-[-0.03em] break-words text-slate-900 sm:text-[2.75rem] lg:text-[3.25rem] font-[family-name:var(--font-body)] dark:text-white">
          {title}
        </h1>

        <p className="mt-3 text-lg text-slate-500 sm:text-xl dark:text-slate-400">
          by {author}
        </p>

        <p className="mt-5 max-w-2xl text-[15px] leading-[1.6] text-slate-500 sm:text-base dark:text-slate-400">
          {description}
        </p>

        <BookBorrowPanel
          key={bookId}
          id={bookId}
          book={book}
          initialBorrow={borrow}
          user={user}
        />
      </div>
    </div>
  );
}

/**
 * `/all-books/[id]` page.
 *
 * Padding `px-4 sm:px-6`, centered `max-w-6xl`. Single column on mobile,
 * two-column at `lg`. Data streams in with `Suspense`.
 */
export default async function BookDetailsPage(props: BookDetailsPageProps) {
  const { id } = await props.params;

  return (
    <main className="flex-1 bg-white px-4 py-10 sm:px-6 md:py-14 dark:bg-slate-950">
      <div className="mx-auto w-full max-w-6xl">
        <Suspense fallback={<BookDetailsSkeleton />}>
          <BookDetailsContent id={id} />
        </Suspense>
      </div>
    </main>
  );
}
