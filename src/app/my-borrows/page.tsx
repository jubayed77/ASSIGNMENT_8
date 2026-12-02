"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { toast } from "react-hot-toast";

import { authClient } from "@/lib/auth-client";
import type { Book, BorrowRecord, BorrowRow, MyBorrowsPageProps } from "@/types";
import ImageCard from "@/components/shared/ImageCard";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

const BORROWS_URL = `${process.env.NEXT_PUBLIC_SERVER_URI}/my-borrows`;
const BOOKS_URL = `${process.env.NEXT_PUBLIC_SERVER_URI}/all-books`;
const RETURN_URL = `${process.env.NEXT_PUBLIC_SERVER_URI}/return-book`;

/** Borrows run for a week; the return date is highlighted once it passes. */
const LOAN_DAYS = 7;

/** Flat cover colors used when a book has no cover image of its own. */
const coverTones = [
  "bg-[#A9E5C7]",
  "bg-[#F9C6A5]",
  "bg-[#FBD95B]",
  "bg-[#C9CBFA]",
  "bg-[#F7B7D2]",
  "bg-[#B9D9F2]",
];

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

const returnToast = () =>
  toast.success("Book returned successfully", {
    position: "bottom-left",
    icon: (
      <Check className="size-5 text-white" strokeWidth={3} aria-hidden="true" />
    ),
    style: {
      borderRadius: "10px",
      background: "#131B3F",
      color: "#F8FAFC",
      fontSize: "15px",
      fontWeight: 500,
      padding: "14px 18px",
      boxShadow: "0 12px 30px -12px rgba(15, 23, 42, 0.5)",
    },
  });

export default function MyBorrowsPage(_props: MyBorrowsPageProps) {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [borrows, setBorrows] = useState<BorrowRow[]>([]);
  // Tracks which account has been fetched so loading can be derived instead of
  // set synchronously inside the effect.
  const [loadedEmail, setLoadedEmail] = useState<string | null>(null);
  const [hasError, setHasError] = useState(false);
  const [returningId, setReturningId] = useState<string | null>(null);

  const email = user?.email?.trim().toLowerCase() || null;
  const isLoading = isPending || (!!email && loadedEmail !== email);
  const showLoginPrompt = !isPending && !user;
  const hasBorrows = borrows.length > 0;

  useEffect(() => {
    if (isPending || !email) return;

    let cancelled = false;

    const loadBorrows = async () => {
      try {
        const [borrowsRes, booksRes] = await Promise.all([
          fetch(`${BORROWS_URL}?email=${encodeURIComponent(email)}`, {
            cache: "no-store",
          }),
          fetch(BOOKS_URL, { cache: "no-store" }).catch(() => null),
        ]);

        if (!borrowsRes.ok) throw new Error(`Request failed: ${borrowsRes.status}`);

        const borrowData: unknown = await borrowsRes.json();
        const bookData: unknown = booksRes?.ok ? await booksRes.json() : [];

        if (cancelled) return;

        const books = Array.isArray(bookData) ? (bookData as Book[]) : [];
        const booksById = new Map<string, Book>();
        for (const book of books) {
          booksById.set(String(book._id ?? book.id ?? ""), book);
        }

        const records = Array.isArray(borrowData)
          ? (borrowData as BorrowRecord[])
          : [];

        const rows: BorrowRow[] = [];
        for (const record of records) {
          if (record.returned === true) continue;

          const borrowId = String(record._id ?? record.id ?? "");
          if (!borrowId) continue;

          const book = booksById.get(String(record.bookId ?? ""));
          const borrowedAt = parseDate(record.borrowedAt);

          rows.push({
            borrowId,
            bookId: String(record.bookId ?? ""),
            title:
              record.bookTitle?.trim() || book?.title?.trim() || "Untitled",
            cover: book?.imageUrl?.trim() || book?.image?.trim() || "",
            borrowedAt,
            dueAt: borrowedAt ? addDays(borrowedAt, LOAN_DAYS) : null,
          });
        }

        setBorrows(rows);
        setHasError(false);
      } catch {
        if (!cancelled) setHasError(true);
      } finally {
        if (!cancelled) setLoadedEmail(email);
      }
    };

    void loadBorrows();

    return () => {
      cancelled = true;
    };
  }, [isPending, email]);

  const handleReturn = async (borrowId: string) => {
    if (!borrowId || returningId) return;

    setReturningId(borrowId);

    try {
      const res = await fetch(RETURN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ borrowId }),
      });

      const data: unknown = await res.json().catch(() => null);
      if (!res.ok) {
        const message =
          data && typeof data === "object" && "message" in data
            ? String((data as { message: unknown }).message)
            : "";
        throw new Error(message || "Return failed");
      }

      setBorrows((current) =>
        current.filter((borrow) => borrow.borrowId !== borrowId)
      );
      returnToast();
    } catch (err) {
      const message =
        err instanceof Error && err.message && err.message !== "Return failed"
          ? err.message
          : "Could not return this book. Please try again.";
      toast.error(message);
    } finally {
      setReturningId(null);
    }
  };

  return (
    <main className="flex-1 bg-[#F4F5F8] px-4 py-12 md:py-16 dark:bg-slate-950">
      <div className="mx-auto w-full max-w-6xl">
        {/* Page header */}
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

        {/* Loans */}
        {showLoginPrompt ? (
          <div className="mt-10 overflow-hidden rounded-2xl border border-[#E5E7EF] bg-white px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="text-base font-semibold text-[#131B3F] dark:text-white">
              Log in to see your borrows
            </p>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              Your loans live on your account, so we need to know who you are.
            </p>
            <Link
              href="/login"
              className="mt-5 inline-flex rounded-lg bg-[#131B3F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#202A55] dark:bg-white dark:text-[#131B3F] dark:hover:bg-slate-200"
            >
              Log in
            </Link>
          </div>
        ) : isLoading ? (
          <div className="mt-10 overflow-hidden rounded-2xl border border-[#E5E7EF] bg-white dark:border-slate-800 dark:bg-slate-900">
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
        ) : hasError ? (
          <div className="mt-10 overflow-hidden rounded-2xl border border-[#E5E7EF] bg-white px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="text-base font-semibold text-[#131B3F] dark:text-white">
              Could not load your borrows
            </p>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              Make sure the API server is running on port 8000, then reload this
              page.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-lg bg-[#131B3F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#202A55] dark:bg-white dark:text-[#131B3F] dark:hover:bg-slate-200"
            >
              Try again
            </button>
          </div>
        ) : !hasBorrows ? (
          <div className="mt-10 overflow-hidden rounded-2xl border border-[#E5E7EF] bg-white px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="text-base font-semibold text-[#131B3F] dark:text-white">
              Nothing on loan
            </p>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              Borrow a book and it will show up here.
            </p>
            <Link
              href="/all-books"
              className="mt-5 inline-flex rounded-lg bg-[#131B3F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#202A55] dark:bg-white dark:text-[#131B3F] dark:hover:bg-slate-200"
            >
              Browse all books
            </Link>
          </div>
        ) : (
          <div className="mt-10 overflow-hidden rounded-2xl border border-[#E5E7EF] bg-white dark:border-slate-800 dark:bg-slate-900">
            <Table className="min-w-[900px]">
              <TableHeader>
                <TableRow className="border-b border-[#E9EAF0] bg-[#F8F9FB] hover:bg-[#F8F9FB] dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-900">
                  <TableHead
                    scope="col"
                    className="h-14 w-[80px] pl-7 text-sm font-medium text-slate-500 dark:text-slate-400"
                  >
                    Image
                  </TableHead>
                  <TableHead
                    scope="col"
                    className="h-14 pl-9 text-sm font-medium text-slate-500 dark:text-slate-400"
                  >
                    Title
                  </TableHead>
                  <TableHead
                    scope="col"
                    className="h-14 w-[210px] text-sm font-medium text-slate-500 dark:text-slate-400"
                  >
                    Borrow Date
                  </TableHead>
                  <TableHead
                    scope="col"
                    className="h-14 w-[210px] text-sm font-medium text-slate-500 dark:text-slate-400"
                  >
                    Return Date
                  </TableHead>
                  <TableHead scope="col" className="h-14 w-[231px] pr-7">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {borrows.map((borrow, index) => {
                  const overdue = isPastDue(borrow.dueAt);
                  const isReturning = returningId === borrow.borrowId;

                  return (
                    <TableRow
                      key={borrow.borrowId}
                      className="border-b border-[#ECEDF2] hover:bg-[#FAFBFD] dark:border-slate-800 dark:hover:bg-slate-900"
                    >
                      <TableCell className="w-[80px] py-3 pl-7 pr-2.5">
                        <Link
                          href={`/all-books/${borrow.bookId}`}
                          aria-label={`View details for ${borrow.title}`}
                          className={cn(
                            "relative block h-[84px] w-[52px] overflow-hidden rounded-lg",
                            coverTones[index % coverTones.length]
                          )}
                        >
                          {borrow.cover ? (
                            <ImageCard
                              src={borrow.cover}
                              alt={`Cover of ${borrow.title}`}
                            />
                          ) : null}
                        </Link>
                      </TableCell>
                      <TableCell className="py-3 pl-9 pr-4">
                        <p className="text-[17px] font-bold text-[#131B3F] dark:text-white">
                          {borrow.bookId ? (
                            <Link
                              href={`/all-books/${borrow.bookId}`}
                              className="transition-colors hover:text-[#3B4EF5] hover:underline hover:underline-offset-4"
                            >
                              {borrow.title}
                            </Link>
                          ) : (
                            borrow.title
                          )}
                        </p>
                      </TableCell>
                      <TableCell className="w-[210px] py-3 text-[15px] text-slate-600 dark:text-slate-300">
                        {formatDate(borrow.borrowedAt)}
                      </TableCell>
                      <TableCell
                        className={cn(
                          "w-[210px] py-3 text-[15px]",
                          overdue
                            ? "font-medium text-[#C0272D] dark:text-red-400"
                            : "text-slate-600 dark:text-slate-300"
                        )}
                      >
                        {formatDate(borrow.dueAt)}
                      </TableCell>
                      <TableCell className="w-[231px] py-3 pr-7">
                        <div className="flex justify-end">
                          <Button
                            type="button"
                            onClick={() => handleReturn(borrow.borrowId)}
                            disabled={isReturning}
                            aria-label={`Return ${borrow.title}`}
                            className="h-12 w-[180px] rounded-xl bg-[#151C3D] px-6 text-base font-bold text-white hover:bg-[#202A55] focus-visible:ring-[#151C3D]/30 disabled:opacity-60 dark:bg-white dark:text-[#151C3D] dark:hover:bg-slate-200"
                          >
                            {isReturning ? "Returning..." : "Return Book"}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </main>
  );
}
