"use client";

import { useEffect, useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { toast } from "react-hot-toast";

import { authClient } from "@/lib/auth-client";
import getTokenFormClient from "@/lib/getTokenFormClient";

import type { Book, BookDetailsClientProps, BorrowRecord } from "@/types";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_SERVER_URI ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8000"
)
  .trim()
  .replace(/\/+$/, "");
const BORROW_URL = `${API_BASE_URL}/borrow-book`;
const RETURN_URL = `${API_BASE_URL}/return-book`;
const MY_BORROWS_URL = `${API_BASE_URL}/my-borrows`;

/* --------------------------------------------------------------- helpers */

/** Parse a number-or-string into a finite number, or null. */
const toNumber = (value: number | string | undefined): number | null => {
  if (value === undefined || value === null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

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
  if (data && typeof data === "object" && "message" in data) {
    const message = (data as { message: unknown }).message;
    if (message !== undefined && message !== null && message !== "") return String(message);
  }
  return fallback;
};

/** Read `borrowId` off an unknown JSON body, if present. */
const borrowIdFrom = (data: unknown): string => {
  if (!data || typeof data !== "object") return "";

  const record = data as Record<string, unknown>;
  for (const key of ["borrowId", "_id", "id", "insertedId"] as const) {
    const value = record[key];
    if (value !== undefined && value !== null && value !== "") return String(value);
  }
  return "";
};

/** Shape of the per-key borrow lookup stored in state. */
type MyBorrow = {
  key: string;
  record: BorrowRecord | null;
} | null;

/* --------------------------------------------------------------- component */

/**
 * Interactive half of the book details page.
 *
 * NOTE: The current `/all-books/[id]` route uses the server-rendered
 * `BookBorrowPanel`. This standalone client version is kept for reference.
 *
 * The public book record is fetched + cached on the server and passed in;
 * per-user borrow state and mutations are handled here and are never cached.
 *
 * Responsiveness: single column on mobile, two-column at `lg`; wrapping
 * action buttons; no horizontal overflow on small screens.
 */
export default function BookDetailsClient({ id, book: initialBook }: BookDetailsClientProps) {
  const router = useRouter();
  const { data: session, isPending: isSessionPending } = authClient.useSession();
  const user = session?.user;

  const [book, setBook] = useState<Book>(initialBook);

  // Does the signed-in reader already hold this book? Fetched async, so the
  // loading flag is derived from the key rather than set inside the effect.
  const [myBorrow, setMyBorrow] = useState<MyBorrow>(null);
  const [isBorrowing, setIsBorrowing] = useState(false);
  const [isReturning, setIsReturning] = useState(false);

  const title = book.title?.trim() || "Untitled";
  const author = book.author?.trim() || "Unknown author";
  const category = book.genre?.trim() || book.category?.trim() || "Others";
  const cover = book.imageUrl?.trim() || book.image?.trim() || "";
  const addedBy =
    book.userName?.trim() || book.name?.trim() || book.added_by?.trim() || "BookNook reader";
  const addedByEmail =
    book.userEmail?.trim() || book.email?.trim() || book.added_email?.trim() || "";

  const bookId = String(book._id || book.id || id);

  const totalCopies = toNumber(book.copies);
  const leftCopies =
    toNumber(book.copiesLeft) ??
    (totalCopies !== null
      ? Math.max(totalCopies - (toNumber(book.borrowed) ?? 0), 0)
      : null);

  const email = user?.email?.trim().toLowerCase() || null;
  const borrowKey = email ? `${bookId}::${email}` : null;

  // Fetch whether this reader already holds a copy (active loan).
  // Uses a `cancelled` flag so a late response can't set state after unmount;
  // no setState is called synchronously inside the effect.
  useEffect(() => {
    if (!borrowKey || !email) return;

    let cancelled = false;

    const loadBorrow = async () => {
      try {
        const token = await getTokenFormClient();

        // If the JWT is missing/undefined, stop the request.
        if (!token) {
          if (!cancelled) {
            toast.error("Not authenticated");
            setMyBorrow({ key: borrowKey, record: null });
          }
          return;
        }

        // GET /my-borrows?email=... on the external API; Bearer JWT required.
        const res = await fetch(`${MY_BORROWS_URL}?email=${encodeURIComponent(email)}`, {
          cache: "no-store",
          headers: { authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);

        const data: unknown = await res.json();
        if (cancelled) return;

        const list = Array.isArray(data) ? (data as BorrowRecord[]) : [];
        const record =
          list.find((item) => String(item.bookId) === bookId && item.returned !== true) ?? null;

        setMyBorrow({ key: borrowKey, record });
      } catch {
        // A failed status check must not block borrowing; the borrow endpoint
        // re-validates duplicates server-side anyway.
        if (!cancelled) setMyBorrow({ key: borrowKey, record: null });
      }
    };

    void loadBorrow();

    return () => {
      cancelled = true;
    };
  }, [borrowKey, email, bookId]);

  const activeBorrow = myBorrow && myBorrow.key === borrowKey ? myBorrow.record : null;
  const isCheckingBorrow = !!borrowKey && (!myBorrow || myBorrow.key !== borrowKey);

  const year = toNumber(book.year);
  const description =
    book.description?.trim() ||
    [
      category !== "Others" ? `A ${category} title` : "A BookNook shelf title",
      year !== null ? `first published in ${year}` : "",
    ]
      .filter(Boolean)
      .join(" ") + ".";

  // POST /borrow-book on the external Express API; Bearer JWT required.
  const handleBorrow = async () => {
    if (!user?.email) {
      toast.error("Log in to borrow this book");
      router.push("/login");
      return;
    }
    if (isBorrowing || activeBorrow) return;
    if (leftCopies !== null && leftCopies <= 0) {
      toast.error("No copies left right now");
      return;
    }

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
          authorization: `Bearer ${token}`,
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

      // Keep the copies panel in sync without a refetch.
      setBook((prev) => {
        const nextLeft = leftCopies !== null ? Math.max(leftCopies - 1, 0) : null;
        return {
          ...prev,
          borrowed: (toNumber(prev.borrowed) ?? 0) + 1,
          ...(nextLeft !== null ? { copiesLeft: nextLeft } : {}),
        };
      });

      setMyBorrow({
        key: borrowKey ?? `${bookId}::${user.email.trim().toLowerCase()}`,
        record: {
          _id: borrowIdFrom(data),
          bookId,
          userEmail: user.email.trim().toLowerCase(),
          returned: false,
          borrowedAt: new Date().toISOString(),
        },
      });

      toast.success("Book borrowed! Enjoy your read.");
    } catch (err) {
      const message =
        err instanceof Error && err.message && err.message !== "Borrow failed"
          ? err.message
          : "Could not borrow this book. Please try again.";
      toast.error(message);
    } finally {
      setIsBorrowing(false);
    }
  };

  // POST /return-book on the external Express API; Bearer JWT required.
  const handleReturn = async () => {
    const borrowId = activeBorrow?._id || activeBorrow?.id;
    if (!borrowKey || !borrowId || isReturning) return;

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
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ borrowId }),
      });

      const data: unknown = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(messageFrom(data, "Return failed"));
      }

      setBook((prev) => {
        const nextLeft =
          leftCopies !== null ? Math.min(leftCopies + 1, totalCopies ?? leftCopies + 1) : null;
        return {
          ...prev,
          borrowed: Math.max((toNumber(prev.borrowed) ?? 1) - 1, 0),
          ...(nextLeft !== null ? { copiesLeft: nextLeft } : {}),
        };
      });
      // Keep the same key so the button returns to a usable Borrow state.
      setMyBorrow({ key: borrowKey, record: null });

      toast.success("Book returned. Thanks!");
    } catch (err) {
      const message =
        err instanceof Error && err.message && err.message !== "Return failed"
          ? err.message
          : "Could not return this book. Please try again.";
      toast.error(message);
    } finally {
      setIsReturning(false);
    }
  };

  return (
    <main className="flex-1 bg-white px-4 py-10 sm:px-6 md:py-14 dark:bg-slate-950">
      <div className="mx-auto w-full max-w-6xl">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:gap-14">

          <div className="self-start rounded-[28px] bg-[#EDEFFE] p-4 lg:sticky lg:top-24 dark:bg-[#1E2348]">
            <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-[#A6E6C6]">
              {cover ? (
                // eslint-disable-next-line @next/next/no-img-element -- readers paste arbitrary cover URLs
                <img
                  src={cover}
                  alt={`Cover of ${title}`}
                  className="absolute inset-0 size-full object-cover"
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
                <button
                  type="button"
                  onClick={handleReturn}
                  disabled={isReturning}
                  className="h-12 w-full rounded-lg bg-emerald-600 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {isReturning ? "Returning..." : "Return This Book"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleBorrow}
                  disabled={
                    isBorrowing ||
                    isCheckingBorrow ||
                    isSessionPending ||
                    (leftCopies !== null && leftCopies <= 0)
                  }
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
                . Return it when you are done.
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </main>
  );
}
