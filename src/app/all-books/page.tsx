
import { Suspense } from "react";

import AllBooksGrid from "@/components/all-books/AllBooksGrid";
import ReloadButton from "@/components/shared/ReloadButton";

import { cn } from "@/lib/utils";

import { getAllBooks } from "@/lib/books";

import type { AllBooksPageProps, Book, BookFilter } from "@/types";

export const dynamic = "force-dynamic";

const FILTERS: readonly BookFilter[] = [
  "All",
  "Fiction",
  "Science",
  "History",
  "Kids",
  "Others",
];

function StaticFilterPills() {
  return (
    <div
      role="group"
      aria-label="Filter books by category"
      className="mt-7 flex flex-wrap gap-2"
    >
      {FILTERS.map((filter) => (
        <button
          key={filter}
          type="button"
          aria-pressed={filter === "All"}
          className={cn(
            "inline-flex min-h-11 items-center rounded-full px-4 py-2 text-sm font-medium transition-colors",
            filter === "All"
              ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900"
              : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          )}
        >
          {filter}
        </button>
      ))}
    </div>
  );
}

function AllBooksSkeleton() {
  return (
    <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {["s1", "s2", "s3", "s4", "s5", "s6"].map((key) => (
        <div
          key={key}
          className="rounded-2xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900"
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
  );
}

async function AllBooksShelf() {
  let books: Book[] = [];

  try {

    books = await getAllBooks();
  } catch (error) {

    console.error("[AllBooks] Could not load the shelf:", error);

    const reason = error instanceof Error ? error.message : String(error);

    return (
      <>
        <StaticFilterPills />
        <div className="mt-8">
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="text-base font-semibold text-slate-900 dark:text-white">
              Could not load the shelf
            </p>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              Make sure the API server is running on port 8000, then reload this
              page.
            </p>

            <p className="mt-2 text-xs break-words text-slate-400 dark:text-slate-500">
              Error: {reason}
            </p>
            <ReloadButton className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200" />
          </div>
        </div>
      </>
    );
  }

  return <AllBooksGrid books={books} />;
}

export default function AllBooksPage(_props: AllBooksPageProps) {
  return (
    <main className="flex-1 bg-white px-4 py-12 sm:px-6 md:py-16 dark:bg-slate-950">
      <div className="mx-auto w-full max-w-6xl">

        <p className="text-sm font-medium text-[#3B4EF5]">The whole shelf</p>
        <h1 className="mt-1.5 text-4xl font-bold tracking-tight text-slate-900 md:text-5xl dark:text-white">
          All Books
        </h1>
        <p className="mt-2 text-base text-slate-500 dark:text-slate-400">
          Every book our readers have added.
        </p>

        <Suspense
          fallback={
            <>
              <StaticFilterPills />
              <AllBooksSkeleton />
            </>
          }
        >
          <AllBooksShelf />
        </Suspense>
      </div>
    </main>
  );
}
