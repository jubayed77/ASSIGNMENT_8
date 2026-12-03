"use client";

import { useRef, useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { Check } from "lucide-react";
import { toast } from "react-hot-toast";

import getTokenFormClient from "@/lib/getTokenFormClient";

import type { Book, BorrowRecord } from "@/types";

// Same normalization as `@/lib/books` / `MyBorrowsClient`: trim stray
// whitespace and strip trailing slashes so we never call `//borrow-book`.
const API_BASE_URL = (
  process.env.NEXT_PUBLIC_SERVER_URI ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8000"
)
  .trim()
  .replace(/\/+$/, "");
const BORROW_URL = `${API_BASE_URL}/borrow-book`;
const RETURN_URL = `${API_BASE_URL}/return-book`;

/* --------------------------------------------------------------- helpers */

/** Parse a number-or-string into a finite number, or null. */
const toNumber = (value: number | string | undefined): number | null => {
  if (value === undefined || value === null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

/** Tapping the button on a book the reader already holds just toasts them. */
const alreadyBorrowedToast = () =>
  toast("You have already borrowed this book — one copy per reader.", {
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

/** Label for the borrow button (no nested ternary). */
const borrowButtonLabel = (
  isBorrowing: boolean,
  leftCopies: number | null
): string => {
  if (isBorrowing) return "Borrowing...";
  if (leftCopies !== null && leftCopies <= 0) return "No copies left";
  return "Borrow This Book";
};

/** Read `message` off an unknown JSON body, if present. */
const messageFrom = (data: unknown, fallback: string): string => {
  if (data && typeof data === "object") {
    for (const key of ["message", "msg", "error"] as const) {
      if (key in data) {
        const value = (data as Record<string, unknown>)[key];
        if (value !== undefined && value !== null && value !== "") return String(value);
      }
    }
  }
  return fallback;
};

/** Read the newly-created borrow record id off common API response shapes. */
const borrowIdFrom = (data: unknown): string => {
  if (!data || typeof data !== "object") return "";

  const record = data as Record<string, unknown>;
  for (const key of ["borrowId", "_id", "id", "insertedId"] as const) {
    const value = record[key];
    if (value !== undefined && value !== null && value !== "") return String(value);
  }

  for (const key of ["borrow", "record", "data"] as const) {
    const value = record[key];
    if (value && typeof value === "object") {
      const nested = borrowIdFrom(value);
      if (nested) return nested;
    }
  }

  return "";
};

type BorrowUser = {
  name: string;
  email: string;
} | null;

type BookBorrowPanelProps = {
  id: string;
  book: Book;
  initialBorrow: BorrowRecord | null;
  user: BorrowUser;
};

/* --------------------------------------------------------------- component */

/**
 * Per-reader part of the book page: current loan, copies left and the
 * borrow/return actions. Everything else on the page is server-rendered.
 *
 * Responsiveness: info cards stack on mobile, split at `sm`; action buttons
 * wrap, are full tap targets (48px) and never overflow a 320px screen.
 */
export default function BookBorrowPanel({
  id,
  book,
  initialBorrow,
  user,
}: BookBorrowPanelProps) {
  const router = useRouter();

  const totalCopies = toNumber(book.copies);
  const borrowedCount = toNumber(book.borrowed) ?? 0;
  const rawLeft =
    toNumber(book.copiesLeft) ??
    (totalCopies !== null ? Math.max(totalCopies - borrowedCount, 0) : null);
  // Clamp into [0, totalCopies]: a stale `copiesLeft` must never make a
  // book borrowable when total copies is 0, nor inflate availability.
  const initialLeft =
    rawLeft === null
      ? null
      : totalCopies !== null
        ? Math.min(Math.max(rawLeft, 0), totalCopies)
        : Math.max(rawLeft, 0);

  // MongoDB stores `_id`; the route parameter is only how we found the book.
  const bookId = String(book._id || book.id || id);

  const [leftCopies, setLeftCopies] = useState<number | null>(initialLeft);
  const [activeBorrow, setActiveBorrow] = useState<BorrowRecord | null>(initialBorrow);
  const [isBorrowing, setIsBorrowing] = useState(false);
  const [isReturning, setIsReturning] = useState(false);
  const borrowInFlight = useRef(false);
  const returnInFlight = useRef(false);

  const addedBy = book.userName?.trim() || book.added_by?.trim() || "BookNook reader";
  const addedByEmail = book.userEmail?.trim() || "";

  // POST /borrow-book on the external Express API; Bearer JWT required.
  const handleBorrow = async () => {
    if (!user?.email) {
      toast.error("Log in to borrow this book");
      router.push("/login");
      return;
    }
    // Local guard closes the gap between click and React re-render; the backend
    // remains authoritative for duplicate/no-copy checks.
    if (isBorrowing || activeBorrow || borrowInFlight.current) return;
    if (leftCopies !== null && leftCopies <= 0) {
      toast.error("No copies left right now");
      return;
    }

    borrowInFlight.current = true;
    setIsBorrowing(true);
    try {
      const token = await getTokenFormClient();

      // If the JWT is missing/undefined, stop the request.
      if (!token) {
        toast.error("Not authenticated");
        return;
      }

      const res = await fetch(BORROW_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bookId,
          userEmail: user.email.trim().toLowerCase(),
          userName: user.name,
        }),
      });

      const data: unknown = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(messageFrom(data, "Borrow failed"));
      }

      setLeftCopies((current) => (current !== null ? Math.max(current - 1, 0) : null));

      setActiveBorrow({
        _id: borrowIdFrom(data),
        bookId,
        userEmail: user.email.trim().toLowerCase(),
        userName: user.name,
        returned: false,
        borrowedAt: new Date().toISOString(),
      });

      toast.success("Book borrowed! Enjoy your read.");
    } catch (err) {
      const message =
        err instanceof Error && err.message && err.message !== "Borrow failed"
          ? err.message
          : "Could not borrow this book. Please try again.";
      toast.error(message);
    } finally {
      borrowInFlight.current = false;
      setIsBorrowing(false);
    }
  };

  // POST /return-book on the external Express API; Bearer JWT required.
  const handleReturn = async () => {
    const borrowId = activeBorrow?._id || activeBorrow?.id;
    if (!user?.email || !borrowId || isReturning || returnInFlight.current) return;

    returnInFlight.current = true;
    setIsReturning(true);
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

      setLeftCopies((current) =>
        current !== null ? Math.min(current + 1, totalCopies ?? current + 1) : null
      );
      setActiveBorrow(null);

      toast.success("Book returned. Thanks!");
    } catch (err) {
      const message =
        err instanceof Error && err.message && err.message !== "Return failed"
          ? err.message
          : "Could not return this book. Please try again.";
      toast.error(message);
    } finally {
      returnInFlight.current = false;
      setIsReturning(false);
    }
  };

  return (
    <>

      <div className="mt-8 grid max-w-2xl grid-cols-1 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 sm:grid-cols-2 sm:divide-x sm:divide-y-0 dark:divide-slate-800 dark:border-slate-800">
        <div className="min-w-0 p-5">
          <p className="text-sm font-semibold text-[#3B4EF5]">Added by</p>
          <p className="mt-1.5 text-base font-semibold break-words text-slate-900 dark:text-white">
            {addedBy}
          </p>
          {addedByEmail ? (
            <p className="mt-0.5 truncate text-sm text-slate-500 dark:text-slate-400">
              {addedByEmail}
            </p>
          ) : null}
        </div>

        <div className="p-5">
          <p className="text-sm font-semibold text-[#3B4EF5]">Copies left</p>
          <p className="mt-1.5 flex items-baseline gap-1.5">
            <span className="text-3xl leading-none font-bold text-slate-900 dark:text-white">
              {leftCopies ?? "—"}
            </span>
            {totalCopies !== null ? (
              <span className="text-base text-slate-500 dark:text-slate-400">
                of {totalCopies}
              </span>
            ) : null}
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        {activeBorrow ? (
          <>

            <button
              type="button"
              onClick={alreadyBorrowedToast}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 sm:w-auto"
            >
              <Check className="size-4" strokeWidth={3} aria-hidden="true" />
              Borrowed
            </button>
            <button
              type="button"
              onClick={handleReturn}
              disabled={isReturning}
              className="h-12 w-full rounded-lg border border-slate-200 bg-white px-6 text-[15px] font-semibold text-slate-900 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
            >
              {isReturning ? "Returning..." : "Return This Book"}
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={handleBorrow}
            disabled={isBorrowing || (leftCopies !== null && leftCopies <= 0)}
            className="h-12 w-full rounded-lg bg-[#3B4EF5] px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[#2f44f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B4EF5] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600 sm:w-auto dark:disabled:bg-slate-800 dark:disabled:text-slate-400"
          >
            {borrowButtonLabel(isBorrowing, leftCopies)}
          </button>
        )}
        <Link
          href="/all-books"
          className="inline-flex h-12 w-full items-center justify-center rounded-lg border border-slate-200 bg-white px-6 text-[15px] font-semibold text-slate-900 transition-colors hover:bg-slate-50 sm:w-auto dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
        >
          Back to all books
        </Link>
      </div>

      {activeBorrow ? (
        <p className="mt-3 text-sm font-medium text-emerald-600 dark:text-emerald-400">
          You borrowed this book
          {activeBorrow.borrowedAt
            ? ` on ${new Date(activeBorrow.borrowedAt).toLocaleDateString()}`
            : ""}
          . Return it below or{" "}
          <Link
            href="/my-borrows"
            className="underline underline-offset-4 hover:text-emerald-700 dark:hover:text-emerald-300"
          >
            see it in My Borrows
          </Link>
          .
        </p>
      ) : null}
    </>
  );
}
