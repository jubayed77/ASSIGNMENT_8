"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { toast } from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import ImageCard from "@/components/shared/ImageCard";
import type { Book, BookDetailsPageProps, BookFetchState, BorrowRecord } from "@/types";

const API_URL = `${process.env.NEXT_PUBLIC_SERVER_URI}/all-books`;
const BORROW_URL = `${process.env.NEXT_PUBLIC_SERVER_URI}/borrow-book`;
const RETURN_URL = `${process.env.NEXT_PUBLIC_SERVER_URI}/return-book`;
const MY_BORROWS_URL = `${process.env.NEXT_PUBLIC_SERVER_URI}/my-borrows`;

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
        },
    });

export default function BookDetailsPage(props: BookDetailsPageProps) {
    const { id } = use(props.params);
    const router = useRouter();
    const { data: session, isPending: isSessionPending } = authClient.useSession();
    const user = session?.user;

    const [result, setResult] = useState<BookFetchState | null>(null);
    const [myBorrow, setMyBorrow] = useState<{
        key: string;
        record: BorrowRecord | null;
    } | null>(null);
    const [isBorrowing, setIsBorrowing] = useState(false);
    const [isReturning, setIsReturning] = useState(false);

    useEffect(() => {
        let cancelled = false;

        const loadBook = async () => {
            try {
                const res = await fetch(API_URL, { cache: "no-store" });
                if (!res.ok) throw new Error(`Request failed: ${res.status}`);

                const data: unknown = await res.json();
                if (cancelled) return;

                const list = Array.isArray(data) ? (data as Book[]) : [];
                const found = list.find((book) => String(book._id ?? book.id) === id) ?? null;

                setResult({ bookId: id, book: found, failed: false });
            } catch {
                if (!cancelled) setResult({ bookId: id, book: null, failed: true });
            }
        };

        void loadBook();

        return () => {
            cancelled = true;
        };
    }, [id]);

    // Derived from the fetched id so navigating straight to another book shows the skeleton.
    const isLoading = !result || result.bookId !== id;
    const failed = !isLoading && result?.failed === true;
    const book = !isLoading && !failed ? result?.book : null;

    const title = book?.title?.trim() || "Untitled";
    const author = book?.author?.trim() || "Unknown author";
    const category = book?.genre?.trim() || book?.category?.trim() || "Others";
    const cover = book?.imageUrl?.trim() || book?.image?.trim() || "";
    const addedBy = book?.userName?.trim() || book?.added_by?.trim() || "BookNook reader";
    const addedByEmail = book?.userEmail?.trim() || "";

    const totalCopies = toNumber(book?.copies);
    const leftCopies =
        toNumber(book?.copiesLeft) ??
        (totalCopies !== null
            ? Math.max(totalCopies - (toNumber(book?.borrowed) ?? 0), 0)
            : null);

    // Does the signed-in reader already hold this book? Fetched async, so the
    // loading flag is derived from the key rather than set inside the effect.
    const email = user?.email?.trim().toLowerCase() || null;
    const borrowKey = email ? `${id}::${email}` : null;

    useEffect(() => {
        if (!borrowKey || !email) return;

        let cancelled = false;

        const loadBorrow = async () => {
            try {
                const res = await fetch(
                    `${MY_BORROWS_URL}?email=${encodeURIComponent(email)}`,
                    { cache: "no-store" }
                );
                if (!res.ok) throw new Error(`Request failed: ${res.status}`);

                const data: unknown = await res.json();
                if (cancelled) return;

                const list = Array.isArray(data) ? (data as BorrowRecord[]) : [];
                const record =
                    list.find(
                        (item) =>
                            String(item.bookId) === id && item.returned !== true
                    ) ?? null;

                setMyBorrow({ key: borrowKey, record });
            } catch {
                // A failed status check must not block borrowing; the borrow
                // endpoint re-validates duplicates server-side anyway.
                if (!cancelled) setMyBorrow({ key: borrowKey, record: null });
            }
        };

        void loadBorrow();

        return () => {
            cancelled = true;
        };
    }, [borrowKey, email, id]);

    const activeBorrow =
        myBorrow && myBorrow.key === borrowKey ? myBorrow.record : null;
    const isCheckingBorrow = !!borrowKey && (!myBorrow || myBorrow.key !== borrowKey);

    const year = toNumber(book?.year);
    const description =
        book?.description?.trim() ||
        [
            category !== "Others" ? `A ${category} title` : "A BookNook shelf title",
            year !== null ? `first published in ${year}` : "",
        ]
            .filter(Boolean)
            .join(" ") + ".";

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
            const res = await fetch(BORROW_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    bookId: id,
                    userEmail: user.email,
                    userName: user.name,
                }),
            });

            const data: unknown = await res.json().catch(() => null);
            if (!res.ok) {
                const message =
                    data && typeof data === "object" && "message" in data
                        ? String((data as { message: unknown }).message)
                        : "";
                throw new Error(message || "Borrow failed");
            }

            // Keep the copies panel in sync without a refetch.
            setResult((prev) => {
                if (!prev?.book || prev.bookId !== id) return prev;
                const nextLeft =
                    leftCopies !== null ? Math.max(leftCopies - 1, 0) : null;
                return {
                    ...prev,
                    book: {
                        ...prev.book,
                        borrowed: (toNumber(prev.book.borrowed) ?? 0) + 1,
                        ...(nextLeft !== null ? { copiesLeft: nextLeft } : {}),
                    },
                };
            });

            const borrowId =
                data && typeof data === "object" && "borrowId" in data
                    ? String((data as { borrowId: unknown }).borrowId)
                    : "";
            setMyBorrow({
                key: borrowKey ?? `${id}::${user.email.toLowerCase()}`,
                record: {
                    _id: borrowId,
                    bookId: id,
                    userEmail: user.email,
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

    const handleReturn = async () => {
        if (!borrowKey || !activeBorrow?._id || isReturning) return;

        setIsReturning(true);
        try {
            const res = await fetch(RETURN_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ borrowId: activeBorrow._id }),
            });

            const data: unknown = await res.json().catch(() => null);
            if (!res.ok) {
                const message =
                    data && typeof data === "object" && "message" in data
                        ? String((data as { message: unknown }).message)
                        : "";
                throw new Error(message || "Return failed");
            }

            setResult((prev) => {
                if (!prev?.book || prev.bookId !== id) return prev;
                const nextLeft =
                    leftCopies !== null
                        ? Math.min(leftCopies + 1, totalCopies ?? leftCopies + 1)
                        : null;
                return {
                    ...prev,
                    book: {
                        ...prev.book,
                        borrowed: Math.max(
                            (toNumber(prev.book.borrowed) ?? 1) - 1,
                            0
                        ),
                        ...(nextLeft !== null ? { copiesLeft: nextLeft } : {}),
                    },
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
        <main className="flex-1 bg-white px-4 py-10 md:py-14 dark:bg-slate-950">
            <div className="mx-auto w-full max-w-6xl">
                {isLoading ? (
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
                            <div className="mt-7 flex gap-3">
                                <div className="h-12 w-44 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
                                <div className="h-12 w-44 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
                            </div>
                        </div>
                    </div>
                ) : failed ? (
                    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
                        <p className="text-base font-semibold text-slate-900 dark:text-white">
                            Could not load this book
                        </p>
                        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                            Make sure the API server is running on port 8000, then reload this page.
                        </p>
                        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                            <button
                                type="button"
                                onClick={() => window.location.reload()}
                                className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
                            >
                                Try again
                            </button>
                            <Link
                                href="/all-books"
                                className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
                            >
                                Back to all books
                            </Link>
                        </div>
                    </div>
                ) : !book ? (
                    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
                        <p className="text-base font-semibold text-slate-900 dark:text-white">
                            Book not found
                        </p>
                        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                            This book may have been removed from the shelf.
                        </p>
                        <Link
                            href="/all-books"
                            className="mt-5 inline-flex rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
                        >
                            Back to all books
                        </Link>
                    </div>
                ) : (
                    <div className="grid gap-8 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:gap-14">
                        {/* Cover */}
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
                                        <p className="relative z-10 p-5 text-xl leading-tight font-bold text-slate-900 sm:text-2xl">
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

                        {/* Details */}
                        <div className="min-w-0">
                            <span className="inline-flex w-fit items-center rounded-full bg-[#EEF1FE] px-3 py-1.5 text-sm font-medium text-[#3B4EF5] dark:bg-[#2f44f5]/15 dark:text-[#a9b4ff]">
                                {category}
                            </span>

                            <h1 className="mt-4 text-[2rem] leading-[1.08] font-extrabold tracking-[-0.03em] text-slate-900 sm:text-[2.75rem] lg:text-[3.25rem] font-[family-name:var(--font-body)] dark:text-white">
                                {title}
                            </h1>

                            <p className="mt-3 text-lg text-slate-500 sm:text-xl dark:text-slate-400">
                                by {author}
                            </p>

                            <p className="mt-5 max-w-2xl text-[15px] leading-[1.6] text-slate-500 sm:text-base dark:text-slate-400">
                                {description}
                            </p>

                            {/* Added by + copies left */}
                            <div className="mt-8 grid max-w-2xl grid-cols-1 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 sm:grid-cols-2 sm:divide-x sm:divide-y-0 dark:divide-slate-800 dark:border-slate-800">
                                <div className="p-5">
                                    <p className="text-sm font-semibold text-[#3B4EF5]">Added by</p>
                                    <p className="mt-1.5 text-base font-semibold text-slate-900 dark:text-white">
                                        {addedBy}
                                    </p>
                                    {addedByEmail ? (
                                        <p className="mt-0.5 truncate text-sm text-slate-500 dark:text-slate-400">
                                            {addedByEmail}
                                        </p>
                                    ) : null}
                                </div>

                                <div className="p-5">
                                    <p className="text-sm font-semibold text-[#3B4EF5]">
                                        Copies left
                                    </p>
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

                            {/* Actions */}
                            <div className="mt-8 flex flex-wrap gap-3">
                                {activeBorrow ? (
                                    <>
                                        {/* Already held: the button changes colour and toasts
                                            instead of borrowing a second copy. */}
                                        <button
                                            type="button"
                                            onClick={alreadyBorrowedToast}
                                            className="inline-flex h-12 items-center gap-2 rounded-lg bg-emerald-600 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                                        >
                                            <Check className="size-4" strokeWidth={3} aria-hidden="true" />
                                            Borrowed
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleReturn}
                                            disabled={isReturning}
                                            className="h-12 rounded-lg border border-slate-200 bg-white px-6 text-[15px] font-semibold text-slate-900 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
                                        >
                                            {isReturning ? "Returning..." : "Return This Book"}
                                        </button>
                                    </>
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
                                        className="h-12 rounded-lg bg-[#3B4EF5] px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[#2f44f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B4EF5] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600 dark:disabled:bg-slate-800 dark:disabled:text-slate-400"
                                    >
                                        {isBorrowing
                                            ? "Borrowing..."
                                            : leftCopies !== null && leftCopies <= 0
                                              ? "No copies left"
                                              : "Borrow This Book"}
                                    </button>
                                )}
                                <Link
                                    href="/all-books"
                                    className="inline-flex h-12 items-center rounded-lg border border-slate-200 bg-white px-6 text-[15px] font-semibold text-slate-900 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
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
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}
