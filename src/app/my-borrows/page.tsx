
import { Suspense } from "react";
import Link from "next/link";

import MyBorrowsClient from "@/components/my-borrows/MyBorrowsClient";
import ReloadButton from "@/components/shared/ReloadButton";

import { getAllBooks, getBorrowsForEmail } from "@/lib/books";
import { getCurrentIdentity } from "@/lib/session";

import type {
  Book,
  BorrowRecord,
  BorrowRowView,
  MyBorrowsPageProps,
} from "@/types";

export const dynamic = "force-dynamic";

const LOAN_DAYS = 7;

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const parseDate = (value?: string): Date | null => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const addDays = (date: Date, days: number): Date => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

const formatDate = (date: Date | null): string =>
  date ? dateFormatter.format(date) : "—";

const isPastDue = (dueAt: Date | null): boolean => {
  if (!dueAt) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dueDay = new Date(dueAt);
  dueDay.setHours(0, 0, 0, 0);

  return dueDay.getTime() < today.getTime();
};

function MyBorrowsSkeleton() {
  return (
    <div className="mt-10 rounded-2xl border border-[#E5E7EF] bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="h-14 border-b border-[#E9EAF0] bg-[#F8F9FB] dark:border-slate-800 dark:bg-slate-900" />
      {[0, 1, 2].map((row) => (
        <div
          key={row}
          className="flex items-center gap-6 border-b border-[#ECEDF2] px-7 py-3 last:border-b-0 dark:border-slate-800"
        >
          <div className="h-[84px] w-[52px] animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
          <div className="h-4 w-40 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
          <div className="ml-auto h-4 w-24 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
          <div className="h-4 w-24 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
          <div className="h-12 w-[180px] animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
        </div>
      ))}
    </div>
  );
}

function LoginPrompt() {
  return (
    <div className="mt-10 rounded-2xl border border-[#E5E7EF] bg-white px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
      <p className="text-base font-semibold text-[#131B3F] dark:text-white">
        Log in to see your borrows
      </p>
      <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
        Your loans live on your account, so we need to know who you are.
      </p>
      <Link
        href="/login"
        className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#131B3F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#202A55] dark:bg-white dark:text-[#131B3F] dark:hover:bg-slate-200"
      >
        Log in
      </Link>
    </div>
  );
}

function MyBorrowsError({ message }: { message?: string }) {
  return (
    <div className="mt-10 rounded-2xl border border-[#E5E7EF] bg-white px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
      <p className="text-base font-semibold text-[#131B3F] dark:text-white">
        Could not load your borrows
      </p>
      <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
        Make sure the API server is running on port 8000, then reload this page.
      </p>

      {message ? (
        <p className="mt-2 text-xs break-words text-slate-400 dark:text-slate-500">
          Error: {message}
        </p>
      ) : null}
      <ReloadButton className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#131B3F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#202A55] dark:bg-white dark:text-[#131B3F] dark:hover:bg-slate-200" />
    </div>
  );
}

function rowsFrom(records: BorrowRecord[], books: Book[]): BorrowRowView[] {
  const booksById = new Map<string, Book>();
  for (const book of books) {
    booksById.set(String(book._id ?? book.id ?? ""), book);
  }

  const rows: BorrowRowView[] = [];
  for (const record of records) {
    if (record.returned === true) continue;

    const borrowId = String(record._id ?? record.id ?? "");
    if (!borrowId) continue;

    const book = booksById.get(String(record.bookId ?? ""));
    const borrowedAt = parseDate(record.borrowedAt);
    const dueAt = borrowedAt ? addDays(borrowedAt, LOAN_DAYS) : null;

    rows.push({
      borrowId,
      bookId: String(record.bookId ?? ""),
      title: record.bookTitle?.trim() || book?.title?.trim() || "Unknown Book",
      cover: book?.imageUrl?.trim() || book?.image?.trim() || "",
      borrowedAtLabel: formatDate(borrowedAt),
      dueAtLabel: formatDate(dueAt),
      overdue: isPastDue(dueAt),
    });
  }

  return rows;
}

async function MyBorrowsShelf() {
  const identity = await getCurrentIdentity();
  if (!identity?.email) return <LoginPrompt />;

  let rows: BorrowRowView[];
  try {

    const [records, books] = await Promise.all([
      getBorrowsForEmail(identity.email.trim().toLowerCase()),
      getAllBooks().catch(() => [] as Book[]),
    ]);

    rows = rowsFrom(records, books);
  } catch (error) {

    console.error("[MyBorrows] Could not load your borrows:", error);

    const message = error instanceof Error ? error.message : String(error);
    return <MyBorrowsError message={message} />;
  }

  return <MyBorrowsClient initialRows={rows} />;
}

export default function MyBorrowsPage(_props: MyBorrowsPageProps) {
  return (
    <main className="flex-1 bg-[#F4F5F8] px-4 py-12 sm:px-6 md:py-16 dark:bg-slate-950">
      <div className="mx-auto w-full max-w-6xl">

        <p className="text-sm font-medium text-[#3B4EF5] dark:text-[#a9b4ff]">
          On loan
        </p>
        <h1
          style={{ fontFamily: "var(--font-body), Inter, sans-serif" }}
          className="mt-2 text-[42px] leading-[1.02] font-extrabold tracking-[-0.04em] text-[#131B3F] sm:text-[52px] md:text-[60px] dark:text-white"
        >
          My Borrows
        </h1>
        <p className="mt-3 text-[17px] leading-relaxed text-slate-500 dark:text-slate-400">
          Books you have borrowed. Return them when you are done.
        </p>

        <Suspense fallback={<MyBorrowsSkeleton />}>
          <MyBorrowsShelf />
        </Suspense>
      </div>
    </main>
  );
}
