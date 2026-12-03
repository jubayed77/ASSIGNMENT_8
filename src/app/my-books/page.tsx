
import { Suspense } from "react";
import Link from "next/link";

import MyBooksClient from "@/components/my-books/MyBooksClient";
import ReloadButton from "@/components/shared/ReloadButton";

import { listBooksForUser } from "@/lib/books-store";
import { getCurrentIdentity } from "@/lib/session";

import type { Book, MyBooksPageProps } from "@/types";

export const dynamic = "force-dynamic";

function MyBooksSkeleton() {
  return (
    <div className="divide-y divide-slate-100 dark:divide-slate-800">
      {[0, 1, 2, 3].map((row) => (
        <div key={row} className="flex items-center gap-4 px-6 py-5">
          <div className="h-14 w-11 shrink-0 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-48 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
            <div className="h-3 w-28 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
          </div>
          <div className="hidden h-6 w-20 animate-pulse rounded-full bg-slate-100 sm:block dark:bg-slate-800" />
          <div className="hidden h-4 w-8 animate-pulse rounded bg-slate-100 sm:block dark:bg-slate-800" />
          <div className="h-11 w-24 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
        </div>
      ))}
    </div>
  );
}

function LoginPrompt() {
  return (
    <div className="px-6 py-14 text-center">
      <p className="text-base font-semibold text-slate-900 dark:text-white">
        Log in to see your shelf
      </p>
      <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
        Your books live on your account, so we need to know who you are.
      </p>
      <Link
        href="/login"
        className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
      >
        Log in
      </Link>
    </div>
  );
}

function MyBooksError() {
  return (
    <div className="px-6 py-14 text-center">
      <p className="text-base font-semibold text-slate-900 dark:text-white">
        Could not load your shelf
      </p>
      <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
        We could not read your books from the database. Please reload this page.
      </p>
      <ReloadButton className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200" />
    </div>
  );
}

async function MyBooksShelf() {
  const identity = await getCurrentIdentity();
  if (!identity) return <LoginPrompt />;

  let books: Book[] = [];
  try {
    books = await listBooksForUser(identity);
  } catch {
    return <MyBooksError />;
  }

  return <MyBooksClient initialBooks={books} />;
}

export default function MyBooksPage(_props: MyBooksPageProps) {
  return (
    <main className="flex-1 bg-white px-4 py-12 sm:px-6 md:py-16 dark:bg-slate-950">
      <div className="mx-auto w-full max-w-6xl">

        <p className="text-sm font-medium text-[#3B4EF5]">Your shelf</p>
        <h1 className="mt-1.5 text-4xl font-bold tracking-tight text-slate-900 md:text-5xl dark:text-white">
          My Books
        </h1>
        <p className="mt-2 text-base text-slate-500 dark:text-slate-400">
          Books you added. Edit or remove them any time.
        </p>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <Suspense fallback={<MyBooksSkeleton />}>
            <MyBooksShelf />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
