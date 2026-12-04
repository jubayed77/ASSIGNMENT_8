"use client";

import { useEffect, useState } from "react";

import Link from "next/link";

import { Check } from "lucide-react";
import { toast } from "react-hot-toast";

import ImageCard from "@/components/shared/ImageCard";
import { Badge } from "@/components/ui/badge";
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

import getTokenFormClient from "@/lib/getTokenFormClient";

import type { Book, BorrowRowView } from "@/types";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_SERVER_URI ||
  process.env.NEXT_LOCAL_SERVER_URI ||

  "http://localhost:8000"
)
  .trim()
  .replace(/\/+$/, "");
const RETURN_URL = `${API_BASE_URL}/return-book`;
const ALL_BOOKS_URL = `${API_BASE_URL}/all-books`;

/** Unknown-Book fallback for borrows whose snapshot carries no title. */
const UNKNOWN_BOOK_TITLE = "Unknown Book";

/** Message shown for borrows whose book was hard-deleted by the owner. */
const DELETED_BY_OWNER_LABEL = "Deleted by Owner";

const coverTones = [
  "bg-[#A9E5C7]",
  "bg-[#F9C6A5]",
  "bg-[#FBD95B]",
  "bg-[#C9CBFA]",
  "bg-[#F7B7D2]",
  "bg-[#B9D9F2]",
];


const returnToast = () =>
  toast.success("Book returned successfully", {
    position: "bottom-left",
    icon: <Check className="size-5 text-white" strokeWidth={3} aria-hidden="true" />,
    style: {
      borderRadius: "10px",
      background: "#131B3F",
      color: "#F8FAFC",
      fontSize: "15px",
      fontWeight: 500,
      padding: "14px 18px",
      boxShadow: "0 12px 30px -12px rgba(15, 23, 42, 0.5)",
      maxWidth: "calc(100vw - 32px)",
    },
  });


const messageFrom = (data: unknown, fallback: string): string => {
  if (data && typeof data === "object" && "message" in data) {
    const message = (data as { message: unknown }).message;
    if (message !== undefined && message !== null && message !== "") return String(message);
  }
  return fallback;
};

/* ------------------------------------------------- All Books membership */

/** State of the "is this book still on the shelf?" check. */
type AllBooksStatus = "loading" | "ready" | "error";

/** Normalize any id-ish value to a trimmed string key. */
const idKey = (value: unknown): string => String(value ?? "").trim();

/** Stable string id for a book from the All Books list. */
const bookKey = (book: Book): string => idKey(book._id ?? book.id ?? "");

/**
 * Flatten a GET /all-books payload into the set of currently existing book ids.
 * Only the ids are kept; nothing about the books themselves is needed here.
 */
const bookIdSetFrom = (data: unknown): Set<string> => {
  const ids = new Set<string>();
  if (!Array.isArray(data)) return ids;

  const list = data as unknown[];
  for (const item of list) {
    if (!item || typeof item !== "object") continue;
    const key = bookKey(item as Book);
    if (key) ids.add(key);
  }

  return ids;
};

type MyBorrowsClientProps = {
  initialRows: BorrowRowView[];
};


export default function MyBorrowsClient({ initialRows }: MyBorrowsClientProps) {
  const [borrows, setBorrows] = useState<BorrowRowView[]>(initialRows);
  const [returningId, setReturningId] = useState<string | null>(null);

  // Frontend-only check: ids of books that still exist in the main All Books
  // list. `null` + "loading"/"error" means "not verified" — never "deleted".
  const [allBookIds, setAllBookIds] = useState<ReadonlySet<string> | null>(null);
  const [allBooksStatus, setAllBooksStatus] = useState<AllBooksStatus>("loading");

  // Fetch the main All Books list (or just its ids) alongside the borrower's
  // list, so we can tell whether each borrowed book still exists.
  // Same pattern as BookDetailsClient: async effect + `cancelled` flag; no
  // setState is called synchronously inside the effect
  // (`react-hooks/set-state-in-effect`).
  useEffect(() => {
    let cancelled = false;

    const loadAllBookIds = async () => {
      try {
        const token = await getTokenFormClient();

        const headers: Record<string, string> = {};
        // If a JWT is available, send it; the list stays unverified on failure.
        if (token) headers.Authorization = `Bearer ${token}`;

        const res = await fetch(ALL_BOOKS_URL, { cache: "no-store", headers });
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);

        const data: unknown = await res.json();
        if (cancelled) return;

        setAllBookIds(bookIdSetFrom(data));
        setAllBooksStatus("ready");
      } catch (err) {

        if (cancelled) return;

        console.error("[MyBorrows] Could not verify books against All Books:", err);
        // A failed check must NOT mark every borrow as "Deleted by Owner".
        setAllBookIds(null);
        setAllBooksStatus("error");
      }
    };

    void loadAllBookIds();

    return () => {
      cancelled = true;
    };
  }, []);

  /**
   * True only when the All Books check succeeded AND this borrow's bookId is
   * no longer present — i.e. the owner hard-deleted the book.
   */
  const isBookDeleted = (borrow: BorrowRowView): boolean => {
    if (allBooksStatus !== "ready" || !allBookIds) return false;
    return !allBookIds.has(idKey(borrow.bookId));
  };

  // POST /return-book on the external Express API; Bearer JWT required.
  const handleReturn = async (borrowId: string, bookDeleted = false) => {
    if (!borrowId || returningId) return;
    // Never return a book the owner has hard-deleted.
    if (bookDeleted) return;

    setReturningId(borrowId);

    try {
      const token = await getTokenFormClient();

      // If the JWT is missing/undefined, stop the request.
      if (!token) {
        toast.error("Not authenticated");
        return;
      }

      const res = await fetch(RETURN_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ borrowId }),
      });

      const data: unknown = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(messageFrom(data, "Return failed"));
      }

      setBorrows((current) => current.filter((borrow) => borrow.borrowId !== borrowId));
      returnToast();
    } catch (err) {

      console.error("[MyBorrows] Could not return book:", err);
      const message =
        err instanceof Error && err.message && err.message !== "Return failed"
          ? err.message
          : "Could not return this book. Please try again.";
      toast.error(message);
    } finally {
      setReturningId(null);
    }
  };

  // Empty state.
  if (borrows.length === 0) {
    return (
      <div className="mt-10 rounded-2xl border border-[#E5E7EF] bg-white px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
        <p className="text-base font-semibold text-[#131B3F] dark:text-white">
          Nothing on loan
        </p>
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
          Borrow a book and it will show up here.
        </p>
        <Link
          href="/all-books"
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#131B3F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#202A55] dark:bg-white dark:text-[#131B3F] dark:hover:bg-slate-200"
        >
          Browse all books
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-10 rounded-2xl border border-[#E5E7EF] bg-white dark:border-slate-800 dark:bg-slate-900">

      <Table className="min-w-[900px]">
        <TableHeader>
          <TableRow className="border-b border-[#E9EAF0] bg-[#F8F9FB] hover:bg-[#F8F9FB] dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-900">
            <TableHead scope="col" className="h-14 w-[80px] pl-7 text-sm font-medium text-slate-500 dark:text-slate-400">
              Image
            </TableHead>
            <TableHead scope="col" className="h-14 pl-9 text-sm font-medium text-slate-500 dark:text-slate-400">
              Title
            </TableHead>
            <TableHead scope="col" className="h-14 w-[210px] text-sm font-medium text-slate-500 dark:text-slate-400">
              Borrow Date
            </TableHead>
            <TableHead scope="col" className="h-14 w-[210px] text-sm font-medium text-slate-500 dark:text-slate-400">
              Return Date
            </TableHead>
            <TableHead scope="col" className="h-14 w-[231px] pr-7">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {borrows.map((borrow, index) => {
            const isReturning = returningId === borrow.borrowId;
            // Book was hard-deleted by its owner → no longer in All Books.
            const bookDeleted = isBookDeleted(borrow);
            // Still render the borrow snapshot; fall back to "Unknown Book".
            const title = borrow.title?.trim() || UNKNOWN_BOOK_TITLE;
            const coverTone = coverTones[index % coverTones.length];
            // Only link to the book page while the book still exists.
            const canLinkToBook = !bookDeleted && Boolean(borrow.bookId);

            return (
              <TableRow
                key={borrow.borrowId}
                className="border-b border-[#ECEDF2] hover:bg-[#FAFBFD] dark:border-slate-800 dark:hover:bg-slate-900"
              >
                <TableCell className="w-[80px] py-3 pl-7 pr-2.5">
                  {canLinkToBook ? (
                    <Link
                      href={`/all-books/${borrow.bookId}`}
                      aria-label={`View details for ${title}`}
                      className={cn(
                        "relative block h-[84px] w-[52px] overflow-hidden rounded-lg",
                        coverTone
                      )}
                    >
                      {borrow.cover ? (
                        <ImageCard src={borrow.cover} alt={`Cover of ${title}`} />
                      ) : null}
                    </Link>
                  ) : (
                    <div
                      className={cn(
                        "relative block h-[84px] w-[52px] overflow-hidden rounded-lg",
                        coverTone,
                        bookDeleted && "opacity-60"
                      )}
                    >
                      {borrow.cover ? (
                        <ImageCard src={borrow.cover} alt={`Cover of ${title}`} />
                      ) : null}
                    </div>
                  )}
                </TableCell>
                <TableCell className="py-3 pl-9 pr-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[17px] font-bold break-words text-[#131B3F] dark:text-white">
                      {canLinkToBook ? (
                        <Link
                          href={`/all-books/${borrow.bookId}`}
                          className="transition-colors hover:text-[#3B4EF5] hover:underline hover:underline-offset-4"
                        >
                          {title}
                        </Link>
                      ) : (
                        title
                      )}
                    </p>
                    {bookDeleted ? (
                      <Badge
                        variant="destructive"
                        className="border-red-200 bg-red-100 font-semibold text-red-700 dark:border-red-900/50 dark:bg-red-900/30 dark:text-red-300"
                      >
                        {DELETED_BY_OWNER_LABEL}
                      </Badge>
                    ) : null}
                  </div>
                </TableCell>
                <TableCell className="w-[210px] py-3 text-[15px] text-slate-600 dark:text-slate-300">
                  {borrow.borrowedAtLabel}
                </TableCell>
                <TableCell
                  className={cn(
                    "w-[210px] py-3 text-[15px]",
                    borrow.overdue
                      ? "font-medium text-[#C0272D] dark:text-red-400"
                      : "text-slate-600 dark:text-slate-300"
                  )}
                >
                  {borrow.dueAtLabel}
                </TableCell>
                <TableCell className="w-[231px] py-3 pr-7">
                  <div className="flex flex-col items-end gap-1.5">
                    <div className="flex w-full justify-end">
                      <Button
                        type="button"
                        onClick={() => handleReturn(borrow.borrowId, bookDeleted)}
                        disabled={isReturning || bookDeleted}
                        aria-label={
                          bookDeleted
                            ? `Return unavailable — ${title} was deleted by the owner`
                            : `Return ${title}`
                        }
                        title={
                          bookDeleted
                            ? "This book was deleted by the owner and can no longer be returned here."
                            : undefined
                        }
                        className="h-12 min-h-12 w-full max-w-[180px] rounded-xl bg-[#151C3D] px-6 text-base font-bold text-white hover:bg-[#202A55] focus-visible:ring-[#151C3D]/30 disabled:opacity-60 dark:bg-white dark:text-[#151C3D] dark:hover:bg-slate-200"
                      >
                        {isReturning ? "Returning..." : "Return Book"}
                      </Button>
                    </div>
                    {bookDeleted ? (
                      <p className="text-right text-xs font-medium text-[#C0272D] dark:text-red-400">
                        Return is unavailable for deleted books.
                      </p>
                    ) : null}
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
