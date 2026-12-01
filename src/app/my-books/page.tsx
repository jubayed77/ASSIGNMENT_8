"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Book = {
  _id?: string;
  id?: string;
  title?: string;
  author?: string;
  category?: string;
  genre?: string;
  imageUrl?: string;
  image?: string;
  copies?: number | string;
  userEmail?: string;
  added_by?: string;
};

const API_URL = `${process.env.NEXT_PUBLIC_SERVER_URI}/all-books`;

/** Flat cover colors used when a book has no cover image of its own. */
const covers = [
  "bg-[#5F958F]",
  "bg-[#B07C6E]",
  "bg-[#A89049]",
  "bg-[#8C93DC]",
];

const bookId = (book: Book) => String(book._id ?? book.id ?? "");

export default function MyBooksPage() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [books, setBooks] = useState<Book[]>([]);
  // Tracks which inbox has been fetched so loading can be derived instead of
  // set synchronously inside the effect.
  const [loadedEmail, setLoadedEmail] = useState<string | null>(null);
  const [hasError, setHasError] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Book | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const email = user?.email?.trim().toLowerCase();
  const isLoading = isPending || (!!email && loadedEmail !== email);

  useEffect(() => {
    if (isPending || !email) return;

    let cancelled = false;

    const loadBooks = async () => {
      try {
        const res = await fetch(API_URL, { cache: "no-store" });
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);

        const data: unknown = await res.json();
        if (cancelled) return;

        const list = Array.isArray(data) ? (data as Book[]) : [];
        setBooks(
          list.filter(
            (book) =>
              (book.userEmail ?? "").trim().toLowerCase() === email ||
              (book.added_by ?? "").trim().toLowerCase() === email
          )
        );
        setHasError(false);
      } catch {
        if (!cancelled) setHasError(true);
      } finally {
        if (!cancelled) setLoadedEmail(email);
      }
    };

    void loadBooks();

    return () => {
      cancelled = true;
    };
  }, [isPending, email]);

  const handleDelete = async () => {
    if (!pendingDelete) return;

    const id = bookId(pendingDelete);
    setIsDeleting(true);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URI}/delete-book/${id}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);

      setBooks((current) => current.filter((book) => bookId(book) !== id));
      setPendingDelete(null);
    } catch {
      // Keep the dialog open so the user can retry.
    } finally {
      setIsDeleting(false);
    }
  };

  const showLoginPrompt = !isPending && !user;

  return (
    <main className="flex-1 bg-white px-4 py-12 md:py-16 dark:bg-slate-950">
      <div className="mx-auto w-full max-w-6xl">
        {/* Page header */}
        <p className="text-sm font-medium text-[#3B4EF5]">Your shelf</p>
        <h1 className="mt-1.5 text-4xl font-bold tracking-tight text-slate-900 md:text-5xl dark:text-white">
          My Books
        </h1>
        <p className="mt-2 text-base text-slate-500 dark:text-slate-400">
          Books you added. Edit or remove them any time.
        </p>

        {/* Shelf table */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          {showLoginPrompt ? (
            <div className="px-6 py-14 text-center">
              <p className="text-base font-semibold text-slate-900 dark:text-white">
                Log in to see your shelf
              </p>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                Your books live on your account, so we need to know who you are.
              </p>
              <Link
                href="/login"
                className="mt-5 inline-flex rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
              >
                Log in
              </Link>
            </div>
          ) : isLoading ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {[0, 1, 2, 3].map((row) => (
                <div key={row} className="flex items-center gap-4 px-6 py-5">
                  <div className="h-14 w-11 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-48 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                    <div className="h-3 w-28 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                  </div>
                  <div className="h-6 w-20 animate-pulse rounded-full bg-slate-100 dark:bg-slate-800" />
                  <div className="h-4 w-8 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                  <div className="h-9 w-32 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
                </div>
              ))}
            </div>
          ) : hasError ? (
            <div className="px-6 py-14 text-center">
              <p className="text-base font-semibold text-slate-900 dark:text-white">
                Could not load your shelf
              </p>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                Make sure the API server is running on port 8000, then reload
                this page.
              </p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-5 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
              >
                Try again
              </button>
            </div>
          ) : books.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <p className="text-base font-semibold text-slate-900 dark:text-white">
                No books here yet
              </p>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                Be the first — add a book to your shelf.
              </p>
              <Link
                href="/add-Books"
                className="mt-5 inline-flex rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
              >
                Add a book
              </Link>
            </div>
          ) : (
            <Table className="min-w-[720px]">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-6 text-slate-500 dark:text-slate-400">
                    Cover
                  </TableHead>
                  <TableHead className="text-slate-500 dark:text-slate-400">
                    Title
                  </TableHead>
                  <TableHead className="text-slate-500 dark:text-slate-400">
                    Category
                  </TableHead>
                  <TableHead className="text-slate-500 dark:text-slate-400">
                    Copies
                  </TableHead>
                  <TableHead className="pr-6 text-right text-slate-500 dark:text-slate-400">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {books.map((book, index) => {
                  const id = bookId(book);
                  const title = book.title?.trim() || "Untitled";
                  const category =
                    book.genre?.trim() || book.category?.trim() || "Others";
                  const cover =
                    book.imageUrl?.trim() || book.image?.trim() || "";

                  return (
                    <TableRow key={id || index}>
                      <TableCell className="pl-6 py-4">
                        <div
                          className={`relative h-14 w-11 overflow-hidden rounded-lg ${
                            covers[index % covers.length]
                          }`}
                        >
                          {cover ? (
                            // eslint-disable-next-line @next/next/no-img-element -- readers paste arbitrary cover URLs
                            <img
                              src={cover}
                              alt={`Cover of ${title}`}
                              loading="lazy"
                              className="absolute inset-0 size-full object-cover"
                            />
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <p className="text-[15px] font-bold text-slate-900 dark:text-white">
                          {title}
                        </p>
                        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                          {book.author?.trim() || "Unknown author"}
                        </p>
                      </TableCell>
                      <TableCell className="py-4">
                        <Badge
                          variant="secondary"
                          className="bg-[#EEF1FE] px-3 py-1 text-xs font-medium text-[#3B4EF5] dark:bg-[#2f44f5]/15 dark:text-[#a9b4ff]"
                        >
                          {category}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-4 text-sm font-medium text-slate-700 dark:text-slate-300">
                        {book.copies ?? "—"}
                      </TableCell>
                      <TableCell className="py-4 pr-6">
                        <div className="flex items-center justify-end gap-3">
                          <Button
                            variant="outline"
                            nativeButton={false}
                            render={
                              <Link href={`/all-books/${id}`} />
                            }
                            className="h-9 rounded-lg border-slate-200 px-4 font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                          >
                            Edit
                          </Button>
                          <Button
                            variant="destructive"
                            onClick={() => setPendingDelete(book)}
                            className="h-9 rounded-lg bg-[#9E2A2B] px-4 font-semibold text-white hover:bg-[#872324] dark:bg-[#9E2A2B] dark:hover:bg-[#872324]"
                          >
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </div>
      </div>

      {/* Delete confirmation */}
      <Dialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setPendingDelete(null);
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="gap-0 rounded-3xl p-8 sm:max-w-lg"
        >
          <div className="flex size-12 items-center justify-center rounded-2xl bg-[#FDECEC]">
            <Trash2 className="size-5 text-[#D92D20]" aria-hidden="true" />
          </div>

          <DialogHeader className="mt-6 gap-0">
            <DialogTitle className="text-[26px] leading-tight font-bold text-slate-900 dark:text-white">
              Delete this book?
            </DialogTitle>
            <DialogDescription className="mt-3 text-[15px] leading-relaxed text-slate-500 dark:text-slate-400">
              &ldquo;{pendingDelete?.title?.trim() || "This book"}&rdquo; will
              be removed from the shelf and the database. This cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-8 flex flex-row items-center justify-start gap-3">
            <Button
              onClick={handleDelete}
              disabled={isDeleting}
              className="h-12 flex-1 rounded-lg bg-[#C7361F] px-8 text-base font-bold text-white hover:bg-[#AE2E1A] disabled:opacity-60"
            >
              {isDeleting ? "Deleting..." : "Yes, delete"}
            </Button>
            <Button
              variant="outline"
              onClick={() => setPendingDelete(null)}
              disabled={isDeleting}
              className="h-12 rounded-lg border-slate-200 px-8 text-base font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
