

import { Suspense } from "react";

import AddBookForm from "@/components/add-books/AddBookForm";

import { getCurrentUser } from "@/lib/session";

import type { AddBooksPageProps } from "@/types";

export const dynamic = "force-dynamic";

function AddBookLoading() {
  return (
    <main className="flex-1 bg-[#F9F6F0] px-4 py-12 sm:px-6 md:py-16 dark:bg-slate-950">
      <div className="mx-auto w-full max-w-3xl">
        <h1 className="text-4xl font-bold tracking-tight text-[#1A1A1A] md:text-5xl dark:text-slate-100">
          Add a Book
        </h1>
        <p className="mt-3 text-base text-[#5A554A] dark:text-slate-400">
          Share a book with the BookNook community.
        </p>

        <div className="mt-10 w-full overflow-hidden rounded-2xl border border-[#E8E2D5] bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3 border-b border-[#F1ECE3] px-6 py-4 md:px-8 dark:border-slate-800">
            <div className="size-10 animate-pulse rounded-full bg-[#F1ECE3] dark:bg-slate-800" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-32 animate-pulse rounded bg-[#F1ECE3] dark:bg-slate-800" />
              <div className="h-2.5 w-44 animate-pulse rounded bg-[#F1ECE3] dark:bg-slate-800" />
            </div>
          </div>
          <div className="p-6 md:p-8">
            <div className="h-11 animate-pulse rounded-lg bg-[#F1ECE3] dark:bg-slate-800" />
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {[0, 1, 2, 3].map((field) => (
                <div
                  key={field}
                  className="h-11 animate-pulse rounded-lg bg-[#F1ECE3] dark:bg-slate-800"
                />
              ))}
            </div>
            <div className="mt-5 h-28 animate-pulse rounded-lg bg-[#F1ECE3] dark:bg-slate-800" />
          </div>
        </div>
      </div>
    </main>
  );
}

async function AddBookWithUser() {

  const user = await getCurrentUser();

  return (
    <AddBookForm
      user={
        user
          ? { name: user.name, email: user.email, image: user.image }
          : null
      }
    />
  );
}

export default function AddBookPage(_props: AddBooksPageProps) {
  return (
    <Suspense fallback={<AddBookLoading />}>
      <AddBookWithUser />
    </Suspense>
  );
}
