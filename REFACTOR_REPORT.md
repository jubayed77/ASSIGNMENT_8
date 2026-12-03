# Server Component Refactor Report

write by Ai

Date: 2026-12-03

## Summary

- Scanned: **95** `.tsx` files under `src/` (88 originally + 7 new split components).
- Converted Client Components to Server Components: **10**.
- New client components created by splitting: **7**.
- Client directive added to a shared component that genuinely needs it: **1** (`ImageCard`).
- Remaining explicit Client Components: **53** (45 original + 7 new + `ImageCard`).
- Server Components / shared server modules now: **42**.
- Validation: `npm run lint` ✅, `npx tsc --noEmit` ✅, `npm run build` ✅.

## Per-file audit: converted to Server

| File | Old | New | Why / action |
| --- | --- | --- | --- |
| src/app/add-Books/page.tsx | Client | Server | Was the whole add-book form. Now resolves the session user on the server; the form itself runs in AddBookForm. Suspense skeleton preserved. |
| src/app/all-books/page.tsx | Client | Server | Fetches getAllBooks() on the server. Filter pills + six-column grid moved to AllBooksGrid; static pills, skeleton and error state preserved. |
| src/app/all-books/[id]/page.tsx | Client | Server | Awaits the params Promise and fetches the book + current loan on the server. Borrow/return/copies actions moved to BookBorrowPanel. |
| src/app/my-books/page.tsx | Client | Server | Uses getCurrentIdentity() + listBooksForUser() directly against MongoDB. Edit/delete table and dialogs moved to MyBooksClient. |
| src/app/my-borrows/page.tsx | Client | Server | Fetches loans + shelf on the server and prepares date labels. Return action moved to MyBorrowsClient. |
| src/app/profile/page.tsx | Client | Server | Resolves the session user with getCurrentUser(). Edit/logout UI moved to ProfileClient. |
| src/components/home/top-books/top-books.tsx | Client | Server | Async Server Component using getPopularBooks(); skeleton exported for Suspense. Markup unchanged. |
| src/components/home/new-arrivals/new-arrivals.tsx | Client | Server | Async Server Component using getNewArrivals(); skeleton exported for Suspense. Markup unchanged. |
| src/components/ui/label.tsx | Client | Server | Pure <label> wrapper; no hooks or handlers. Directive removed. |
| src/components/ui/table.tsx | Client | Server | Pure table-element wrappers; no hooks or handlers. Directive removed. |

## New client components

| File | Type | Why it is client |
| --- | --- | --- |
| src/components/shared/ReloadButton.tsx | Client | New tiny client boundary for the existing window.location.reload() "Try again" affordance. |
| src/components/all-books/AllBooksGrid.tsx | Client | New client component for the category filter state and the six-column card grid. |
| src/components/all-books/BookBorrowPanel.tsx | Client | New client component for copies-left, borrow/return requests, toasts and the Borrowed state. |
| src/components/my-books/MyBooksClient.tsx | Client | New client component for the edit/delete dialogs, PATCH/DELETE requests and local table updates. |
| src/components/my-borrows/MyBorrowsClient.tsx | Client | New client component for the return action and local row removal. |
| src/components/add-books/AddBookForm.tsx | Client | New client component for FormData, JWT, POST /add-book, router and toast. |
| src/components/profile/ProfileClient.tsx | Client | New client component for edit/save/logout, authClient and router. |

## Modified .tsx files

| File | Old | New | Why / action |
| --- | --- | --- | --- |
| src/app/page.tsx | Server | Server | Already a Server Component. Added force-dynamic + Suspense boundaries/skeletons around the two async shelves. |
| src/components/shared/ImageCard.tsx | Shared (no directive) | Client | Added "use client" because it passes an onError handler to next/image. This is required for the explicit RSC boundary. |

## Remaining Client Components

| File | Why it must stay client |
| --- | --- |
| src/components/all-books/AllBooksClient.tsx | Legacy unused shelf client; state/filter handlers. Not imported by any route. |
| src/components/all-books/BookDetailsClient.tsx | Legacy unused details client; session/effects/borrow actions. Not imported by any route. |
| src/components/home/banner/banner.tsx | Carousel hooks, autoplay interval, matchMedia, mouse/focus handlers. |
| src/components/home/navbar/NabBar.tsx | usePathname, authClient.useSession, theme store/localStorage/document, menu state and handlers. |
| src/components/home/profile/page.tsx | Navbar user menu; session, router, signOut and menu handlers. |
| src/components/login/login.tsx | Controlled form, authClient sign-in, router and window.location redirect. |
| src/components/signup/signUp.tsx | Controlled form, validation, authClient sign-up, router and window.location redirect. |
| src/components/toast-provider.tsx | react-hot-toast Toaster uses client context/hooks. |
| src/components/ui/alert-dialog.tsx | Base UI alert-dialog portal/focus/dismiss state. |
| src/components/ui/avatar.tsx | Base UI avatar manages image-loading/fallback state. |
| src/components/ui/calendar.tsx | react-day-picker with useRef/useEffect. |
| src/components/ui/carousel.tsx | Embla hooks, context, callbacks and scroll state. |
| src/components/ui/chart.tsx | context, useId, useMemo and responsive container. |
| src/components/ui/checkbox.tsx | Base UI checkbox state/indeterminate handling. |
| src/components/ui/code-block.tsx | Copy state, effect and clipboard access. |
| src/components/ui/collapsible.tsx | Base UI collapsible open state. |
| src/components/ui/combobox.tsx | Base UI combobox, filtering and anchor ref. |
| src/components/ui/command.tsx | cmdk client component (command palette) + dialog. |
| src/components/ui/context-menu.tsx | Base UI context-menu interactions. |
| src/components/ui/dialog.tsx | Base UI dialog portal/focus/dismiss state. |
| src/components/ui/direction.tsx | Base UI direction provider/context. |
| src/components/ui/drawer.tsx | Base UI drawer + context/useMemo/snap-point state. |
| src/components/ui/dropdown-menu.tsx | Base UI dropdown-menu interactions. |
| src/components/ui/field.tsx | useMemo + form-field composition state. |
| src/components/ui/hover-card.tsx | Base UI hover-card interactions. |
| src/components/ui/input-group.tsx | Contains an onClick handler in the addon. |
| src/components/ui/input-otp.tsx | OTP context and input handling. |
| src/components/ui/menubar.tsx | Base UI menubar interactions. |
| src/components/ui/message-scroller.tsx | @shadcn/react message-scroller hooks (scroll/visibility). |
| src/components/ui/popover.tsx | Base UI popover interactions. |
| src/components/ui/progress.tsx | Base UI progress state. |
| src/components/ui/questionnaire.tsx | @shadcn/react questionnaire interactive state. |
| src/components/ui/radio-group.tsx | Base UI radio-group interactions. |
| src/components/ui/resizable.tsx | Resizable-panel pointer interaction. |
| src/components/ui/scroll-area.tsx | Base UI scroll-area interactions. |
| src/components/ui/select.tsx | Base UI select interactions. |
| src/components/ui/separator.tsx | Base UI separator client primitive; wrapper kept at the client boundary. |
| src/components/ui/sheet.tsx | Base UI dialog-based sheet. |
| src/components/ui/sidebar.tsx | Context, mobile detection, state and handlers. |
| src/components/ui/switch.tsx | Base UI switch state. |
| src/components/ui/tabs.tsx | Base UI tabs interactions. |
| src/components/ui/toast.tsx | ToastPrimitive.useToastManager hook. |
| src/components/ui/toggle.tsx | Base UI toggle pressed state. |
| src/components/ui/toggle-group.tsx | Context + Base UI toggle group. |
| src/components/ui/tooltip.tsx | Base UI tooltip interactions. |

## Unchanged Server Components

| File | Why / action |
| --- | --- |
| src/app/layout.tsx | Root layout; imports the client navbar, footer and toast provider. No change needed. |
| src/app/login/page.tsx | Thin Server Component wrapper around the client login page. No change needed. |
| src/app/signup/page.tsx | Thin Server Component wrapper around the client signup page. No change needed. |
| src/components/home/footer/Footer.tsx | Static links/icons + server-safe year; already server-rendered. |
| src/components/home/how-borrowing-works/how-borrowing-works.tsx | Static step cards; already server-rendered. |
| src/components/shared/CoverArt.tsx | Pure decorative markup; already server-rendered. |
| src/components/ui/accordion.tsx | No directive; Base UI client primitive is imported directly. Unchanged. |
| src/components/ui/alert.tsx | Plain markup; no client behavior. Unchanged. |
| src/components/ui/aspect-ratio.tsx | Plain wrapper. Unchanged. |
| src/components/ui/attachment.tsx | Plain attachment markup. Unchanged. |
| src/components/ui/badge.tsx | Plain badge markup. Unchanged. |
| src/components/ui/breadcrumb.tsx | Links + static markup. Unchanged. |
| src/components/ui/bubble.tsx | Plain bubble markup. Unchanged. |
| src/components/ui/button.tsx | No directive; uses only from client components in this app; Base UI Button itself is a client primitive. Unchanged. |
| src/components/ui/button-group.tsx | Plain wrapper. Unchanged. |
| src/components/ui/card.tsx | Plain card markup. Unchanged. |
| src/components/ui/empty.tsx | Plain empty-state markup. Unchanged. |
| src/components/ui/input.tsx | Plain <input> wrapper. Unchanged. |
| src/components/ui/item.tsx | Plain item markup. Unchanged. |
| src/components/ui/kbd.tsx | Plain <kbd> wrapper. Unchanged. |
| src/components/ui/marker.tsx | Plain marker markup. Unchanged. |
| src/components/ui/message.tsx | Plain message markup. Unchanged. |
| src/components/ui/native-select.tsx | Plain native select. Unchanged. |
| src/components/ui/navigation-menu.tsx | No directive; Base UI client primitive is imported directly. Unchanged. |
| src/components/ui/pagination.tsx | Links + static markup. Unchanged. |
| src/components/ui/skeleton.tsx | Plain skeleton markup. Unchanged. |
| src/components/ui/slider.tsx | No directive; Base UI client primitive is imported directly. Unchanged. |
| src/components/ui/spinner.tsx | Plain spinner markup. Unchanged. |
| src/components/ui/textarea.tsx | Plain <textarea> wrapper. Unchanged. |
| src/components/ui/trace.tsx | Plain trace markup. Unchanged. |
| src/lib/highlighter.tsx | Server-side syntax highlighting; no client hooks. Unchanged. |

## Supporting .ts changes

| File | Change |
| --- | --- |
| src/lib/session.ts | Added getCurrentUser() returning name/email/image/username; getCurrentIdentity() now derives from it. |
| src/lib/books.ts | Added BorrowRecord import and getBorrowsForEmail() with cache: no-store. |
| src/types/book.ts | Added BorrowRowView with preformatted date labels + overdue flag. |

## Manual review notes

1. The public shelf is now cached by `src/lib/books.ts` (60-second revalidate). The old client code used `cache: "no-store"`; if instant freshness is required, lower the revalidate window or call `revalidateTag("books", "max")` after mutations.
2. `AllBooksClient.tsx` and `BookDetailsClient.tsx` are older, unused variants that differ from the live UI. They were left untouched; consider deleting them after confirming nothing imports them.
3. Breadcrumb/date labels on `/all-books/[id]` and `/my-borrows` are prepared server-side. `BookBorrowPanel` still uses `toLocaleDateString()` for the initial "You borrowed this book on …" line, which can differ between server and browser time zones; use a server-formatted label if strict hydration parity is required.
4. The profile page now uses the session-resolved user and local state. It no longer subscribes to `authClient.useSession()`; a session change in another tab will be picked up on the next navigation/refresh.
5. The add-book form still posts to the external `/add-book` endpoint with a client JWT. This is intentionally client-side.
6. Base UI/shadcn primitives are kept as explicit Client Components where the wrapper uses hooks or interactive state. Two pure-HTML primitives (`label`, `table`) were safely converted.
7. The first `npm run build` attempt hit a transient worker OOM during page-data collection; an immediate retry completed successfully.

## Full updated code

### `src/app/page.tsx`

```tsx
import { Suspense } from "react";
import type { HomePageProps } from "@/types";
import BannerPage from "@/components/home/banner/banner";
import HowBorrowingWorks from "@/components/home/how-borrowing-works/how-borrowing-works";
import NewArrivals, {
  NewArrivalsSkeleton,
} from "@/components/home/new-arrivals/new-arrivals";
import TopBooks, {
  TopBooksSkeleton,
} from "@/components/home/top-books/top-books";

// Both shelves are fetched from the external API at request time.
export const dynamic = "force-dynamic";

export default function HomePage(_props: HomePageProps) {
  return (
    <div>
      <BannerPage />
      <Suspense fallback={<TopBooksSkeleton />}>
        <TopBooks />
      </Suspense>
      <Suspense fallback={<NewArrivalsSkeleton />}>
        <NewArrivals />
      </Suspense>
      <HowBorrowingWorks />
    </div>
  );
}
```

### `src/app/add-Books/page.tsx`

```tsx
import { Suspense } from "react";
import AddBookForm from "@/components/add-books/AddBookForm";
import { getCurrentUser } from "@/lib/session";
import type { AddBooksPageProps } from "@/types";

// The signed-in user is read from the request session.
export const dynamic = "force-dynamic";

function AddBookLoading() {
  return (
    <main className="flex-1 bg-[#F9F6F0] px-4 py-12 md:py-16 dark:bg-slate-950">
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
```

### `src/app/all-books/page.tsx`

```tsx
import { Suspense } from "react";
import { getAllBooks } from "@/lib/books";
import AllBooksGrid from "@/components/all-books/AllBooksGrid";
import ReloadButton from "@/components/shared/ReloadButton";
import { cn } from "@/lib/utils";
import type { AllBooksPageProps, Book, BookFilter } from "@/types";

// The public shelf is read from the external API at request time.
export const dynamic = "force-dynamic";

const FILTERS: readonly BookFilter[] = [
    "All",
    "Fiction",
    "Science",
    "History",
    "Kids",
    "Others",
];

/** Non-interactive pills shown while the shelf streams in / after an error. */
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
                        "rounded-full px-4 py-2 text-sm font-medium transition-colors",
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
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
            {["s1", "s2", "s3", "s4", "s5", "s6"].map((key) => (
                <div
                    key={key}
                    className="rounded-2xl border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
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
    } catch {
        return (
            <>
                <StaticFilterPills />
                <div className="mt-8">
                    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
                        <p className="text-base font-semibold text-slate-900 dark:text-white">
                            Could not load the shelf
                        </p>
                        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                            Make sure the API server is running on port 8000,
                            then reload this page.
                        </p>
                        <ReloadButton className="mt-5 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200" />
                    </div>
                </div>
            </>
        );
    }

    return <AllBooksGrid books={books} />;
}

export default function AllBooksPage(_props: AllBooksPageProps) {
    return (
        <main className="flex-1 bg-white px-4 py-12 md:py-16 dark:bg-slate-950">
            <div className="mx-auto w-full max-w-6xl">
                {/* Page header */}
                <p className="text-sm font-medium text-[#3B4EF5]">
                    The whole shelf
                </p>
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
```

### `src/app/all-books/[id]/page.tsx`

```tsx
import { Suspense } from "react";
import Link from "next/link";
import ImageCard from "@/components/shared/ImageCard";
import BookBorrowPanel from "@/components/all-books/BookBorrowPanel";
import ReloadButton from "@/components/shared/ReloadButton";
import { getBookById, getBorrowsForEmail } from "@/lib/books";
import { getCurrentIdentity } from "@/lib/session";
import type {
    Book,
    BookDetailsPageProps,
    BorrowRecord,
} from "@/types";

// Book data and the reader's loan are request-specific.
export const dynamic = "force-dynamic";

const toNumber = (value: number | string | undefined): number | null => {
    if (value === undefined || value === null || value === "") return null;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
};

function BookDetailsSkeleton() {
    return (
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
    );
}

function BookLoadError() {
    return (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="text-base font-semibold text-slate-900 dark:text-white">
                Could not load this book
            </p>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                Make sure the API server is running on port 8000, then reload
                this page.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <ReloadButton className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200" />
                <Link
                    href="/all-books"
                    className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
                >
                    Back to all books
                </Link>
            </div>
        </div>
    );
}

function BookNotFound() {
    return (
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
    );
}

async function BookDetailsContent({ id }: { id: string }) {
    const identity = await getCurrentIdentity();

    let book: Book | null = null;
    try {
        book = await getBookById(id);
    } catch {
        return <BookLoadError />;
    }

    if (!book) {
        return <BookNotFound />;
    }

    let borrow: BorrowRecord | null = null;
    if (identity?.email) {
        try {
            const records = await getBorrowsForEmail(
                identity.email.trim().toLowerCase()
            );
            borrow =
                records.find(
                    (item) =>
                        String(item.bookId) === id && item.returned !== true
                ) ?? null;
        } catch {
            // A failed status check must not block borrowing; the borrow
            // endpoint re-validates duplicates server-side anyway.
            borrow = null;
        }
    }

    const title = book.title?.trim() || "Untitled";
    const author = book.author?.trim() || "Unknown author";
    const category = book.genre?.trim() || book.category?.trim() || "Others";
    const cover = book.imageUrl?.trim() || book.image?.trim() || "";
    const year = toNumber(book.year);
    const description =
        book.description?.trim() ||
        [
            category !== "Others" ? `A ${category} title` : "A BookNook shelf title",
            year !== null ? `first published in ${year}` : "",
        ]
            .filter(Boolean)
            .join(" ") + ".";

    const user = identity
        ? { name: identity.name, email: identity.email }
        : null;

    return (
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

                <BookBorrowPanel
                    key={id}
                    id={id}
                    book={book}
                    initialBorrow={borrow}
                    user={user}
                />
            </div>
        </div>
    );
}

export default async function BookDetailsPage(props: BookDetailsPageProps) {
    const { id } = await props.params;

    return (
        <main className="flex-1 bg-white px-4 py-10 md:py-14 dark:bg-slate-950">
            <div className="mx-auto w-full max-w-6xl">
                <Suspense fallback={<BookDetailsSkeleton />}>
                    <BookDetailsContent id={id} />
                </Suspense>
            </div>
        </main>
    );
}
```

### `src/app/my-books/page.tsx`

```tsx
import { Suspense } from "react";
import Link from "next/link";

import MyBooksClient from "@/components/my-books/MyBooksClient";
import ReloadButton from "@/components/shared/ReloadButton";
import { listBooksForUser } from "@/lib/books-store";
import { getCurrentIdentity } from "@/lib/session";
import type { Book, MyBooksPageProps } from "@/types";

// The shelf comes from MongoDB and belongs to the signed-in reader.
export const dynamic = "force-dynamic";

function MyBooksSkeleton() {
  return (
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
        className="mt-5 inline-flex rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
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
      <ReloadButton className="mt-5 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200" />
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
          <Suspense fallback={<MyBooksSkeleton />}>
            <MyBooksShelf />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
```

### `src/app/my-borrows/page.tsx`

```tsx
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

// Loans are private, request-time data.
export const dynamic = "force-dynamic";

/** Borrows run for a week; the return date is highlighted once it passes. */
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
    );
}

function LoginPrompt() {
    return (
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
    );
}

function MyBorrowsError() {
    return (
        <div className="mt-10 overflow-hidden rounded-2xl border border-[#E5E7EF] bg-white px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="text-base font-semibold text-[#131B3F] dark:text-white">
                Could not load your borrows
            </p>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                Make sure the API server is running on port 8000, then reload
                this page.
            </p>
            <ReloadButton className="mt-5 rounded-lg bg-[#131B3F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#202A55] dark:bg-white dark:text-[#131B3F] dark:hover:bg-slate-200" />
        </div>
    );
}

function rowsFrom(
    records: BorrowRecord[],
    books: Book[]
): BorrowRowView[] {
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
            title: record.bookTitle?.trim() || book?.title?.trim() || "Untitled",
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
    } catch {
        return <MyBorrowsError />;
    }

    return <MyBorrowsClient initialRows={rows} />;
}

export default function MyBorrowsPage(_props: MyBorrowsPageProps) {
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
                <Suspense fallback={<MyBorrowsSkeleton />}>
                    <MyBorrowsShelf />
                </Suspense>
            </div>
        </main>
    );
}
```

### `src/app/profile/page.tsx`

```tsx
import { Suspense } from "react";
import ProfileClient from "@/components/profile/ProfileClient";
import { getCurrentUser } from "@/lib/session";
import type { ProfilePageProps } from "@/types";

// Profile details come from the better-auth session on each request.
export const dynamic = "force-dynamic";

function ProfileLoading() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <p className="text-sm text-slate-500 dark:text-slate-400">Loading profile...</p>
    </main>
  );
}

async function ProfileWithUser() {
  const user = await getCurrentUser();

  return (
    <ProfileClient
      initialUser={
        user
          ? { name: user.name, email: user.email, image: user.image }
          : null
      }
    />
  );
}

export default function ProfilePage(_props: ProfilePageProps) {
  return (
    <Suspense fallback={<ProfileLoading />}>
      <ProfileWithUser />
    </Suspense>
  );
}
```

### `src/components/home/top-books/top-books.tsx`

```tsx
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { getPopularBooks } from "@/lib/books";
import ImageCard from "@/components/shared/ImageCard";
import ReloadButton from "@/components/shared/ReloadButton";
import type { Book, BookCardTone } from "@/types";

/** Card tones echo the flat category tiles from the design. Rank 1 is the accent card. */
const tones: BookCardTone[] = [
  {
    card: "bg-[#2F44F5] text-white",
    soft: "bg-white/15 text-white",
    muted: "text-blue-100",
    decor: "bg-white/10",
  },
  {
    card: "bg-[#C9CBFA] text-[#1E2270]",
    soft: "bg-white/45 text-[#1E2270]",
    muted: "text-[#3A3F86]",
    decor: "bg-white/30",
  },
  {
    card: "bg-[#F9C6A5] text-[#7A3A12]",
    soft: "bg-white/40 text-[#7A3A12]",
    muted: "text-[#8C4A20]",
    decor: "bg-white/30",
  },
  {
    card: "bg-[#A9E5C7] text-[#0E3D2C]",
    soft: "bg-white/45 text-[#0E3D2C]",
    muted: "text-[#1F5C46]",
    decor: "bg-white/35",
  },
  {
    card: "bg-[#FBD95B] text-[#4A3A0B]",
    soft: "bg-white/40 text-[#4A3A0B]",
    muted: "text-[#6B5714]",
    decor: "bg-white/30",
  },
  {
    card: "bg-[#F7B7D2] text-[#5E1235]",
    soft: "bg-white/40 text-[#5E1235]",
    muted: "text-[#7D2B50]",
    decor: "bg-white/30",
  },
] as const;

const skeletonKeys = ["s1", "s2", "s3", "s4", "s5", "s6"];

const borrowLabel = (count: number) =>
  count > 0 ? `${count} ${count === 1 ? "borrow" : "borrows"}` : "New arrival";

function TopBooksHeading() {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-sm font-medium text-[#3B4EF5] dark:text-[#a9b4ff]">
          Most borrowed
        </p>
        <h2
          id="top-books-heading"
          style={{ fontFamily: "var(--font-body), Inter, sans-serif" }}
          className="mt-1 text-[34px] leading-none font-extrabold tracking-[-0.035em] text-[#131B3F] sm:text-[40px] dark:text-white"
        >
          Top Books
        </h2>
        <p className="mt-2.5 text-sm text-slate-500 dark:text-slate-400">
          The six titles readers borrow the most.
        </p>
      </div>

      <Link
        href="/all-books"
        className="inline-flex h-10 w-fit shrink-0 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
      >
        See All Books
      </Link>
    </div>
  );
}

function TopBooksSection({ children }: { children: React.ReactNode }) {
  return (
    <section
      aria-labelledby="top-books-heading"
      className="w-full bg-white px-4 py-12 sm:px-6 md:py-16 lg:px-10 dark:bg-slate-950"
    >
      <div className="mx-auto w-full max-w-[1240px]">
        <TopBooksHeading />
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}

/** Streamed while the popular-books request is in flight. */
export function TopBooksSkeleton() {
  return (
    <TopBooksSection>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {skeletonKeys.map((key) => (
          <div
            key={key}
            className="min-h-[196px] animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800"
          />
        ))}
      </div>
    </TopBooksSection>
  );
}

export default async function TopBooks() {
  let books: Book[] = [];
  let hasError = false;

  try {
    books = (await getPopularBooks()).slice(0, 6);
  } catch {
    hasError = true;
  }

  return (
    <TopBooksSection>
      {hasError ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-base font-semibold text-[#131B3F] dark:text-white">
            Could not load top books
          </p>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            Make sure the API server is running on port 8000, then reload
            this page.
          </p>
          <ReloadButton className="mt-5 rounded-lg bg-[#131B3F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#202A55] dark:bg-white dark:text-[#131B3F] dark:hover:bg-slate-200" />
        </div>
      ) : books.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-base font-semibold text-[#131B3F] dark:text-white">
            No favourites yet
          </p>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            Once readers start borrowing, the most-loved books will show up
            here.
          </p>
          <Link
            href="/add-Books"
            className="mt-5 inline-flex rounded-lg bg-[#131B3F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#202A55] dark:bg-white dark:text-[#131B3F] dark:hover:bg-slate-200"
          >
            Add a book
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
          {books.map((book, index) => {
            const tone = tones[index % tones.length];
            const title = book.title?.trim() || "Untitled";
            const author = book.author?.trim() || "Unknown author";
            const category =
              book.genre?.trim() || book.category?.trim() || "Others";
            const bookId = book._id ?? book.id ?? String(index);
            const borrowCount = Number(book.borrowCount) || 0;
            const cover = book.imageUrl?.trim() || book.image?.trim() || "";

            return (
              <Link
                key={bookId}
                href={`/all-books/${bookId}`}
                aria-label={`${title} by ${author} — ${borrowLabel(borrowCount)}`}
                className={cn(
                  "group relative flex min-h-[196px] flex-col overflow-hidden rounded-2xl p-4 transition duration-200 hover:-translate-y-1 hover:shadow-[0_16px_32px_-20px_rgba(15,23,42,0.55)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B4EF5] sm:p-5",
                  tone.card
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute -right-10 -bottom-12 size-32 rounded-full transition-transform duration-300 group-hover:scale-110",
                    tone.decor
                  )}
                />

                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                      tone.soft
                    )}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={cn(
                      "truncate rounded-full px-2.5 py-1 text-[10px] font-semibold",
                      tone.soft
                    )}
                  >
                    {borrowLabel(borrowCount)}
                  </span>
                </div>

                <div className="relative z-10 mt-auto pt-4">
                  <p
                    className={cn(
                      "mb-2 text-[10px] font-semibold tracking-[0.12em] uppercase",
                      tone.muted
                    )}
                  >
                    {category}
                  </p>
                  <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-black/10">
                    {cover ? (
                      <ImageCard
                        src={cover}
                        alt={`Cover of ${title}`}
                        sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 17vw"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="flex size-full items-center justify-center"
                      >
                        <BookOpen className="size-8 opacity-40" />
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </TopBooksSection>
  );
}
```

### `src/components/home/new-arrivals/new-arrivals.tsx`

```tsx
import Link from "next/link";
import { cn } from "@/lib/utils";
import { getNewArrivals } from "@/lib/books";
import CoverArt from "@/components/shared/CoverArt";
import ImageCard from "@/components/shared/ImageCard";
import ReloadButton from "@/components/shared/ReloadButton";
import type { Book } from "@/types";

/** Flat artwork used when a book has no cover image of its own. */
const covers = [
  { cover: "bg-[#3B4EF5]", ink: "text-white", shape: "circle" },
  { cover: "bg-[#F9C49B]", ink: "text-[#7A3A12]", shape: "bars" },
  { cover: "bg-[#A6E3C6]", ink: "text-[#0E3D2C]", shape: "circle" },
  { cover: "bg-[#FBD24D]", ink: "text-[#4A3A0B]", shape: "circle" },
  { cover: "bg-[#171A2E]", ink: "text-white", shape: "bars" },
  { cover: "bg-[#C9CBFA]", ink: "text-[#1E2270]", shape: "circle" },
] as const;

const skeletonKeys = ["s1", "s2", "s3", "s4", "s5", "s6"];

function NewArrivalsHeader() {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-[#3B4EF5] dark:text-[#a9b4ff]">
          Just added
        </p>
        <h2
          id="new-arrivals-heading"
          style={{ fontFamily: "var(--font-body), Inter, sans-serif" }}
          className="mt-1 text-[34px] leading-none font-extrabold tracking-[-0.035em] text-[#131B3F] sm:text-[40px] dark:text-white"
        >
          New Arrivals
        </h2>
      </div>

      <Link
        href="/all-books"
        className="mb-1 inline-flex h-10 shrink-0 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
      >
        See All Books
      </Link>
    </div>
  );
}

function NewArrivalsSection({ children }: { children: React.ReactNode }) {
  return (
    <section
      id="new-arrivals"
      aria-labelledby="new-arrivals-heading"
      className="w-full scroll-mt-24 bg-[#F7F8FA] px-4 py-12 sm:px-6 md:py-16 lg:px-10 dark:bg-slate-950"
    >
      <div className="mx-auto w-full max-w-[1240px]">
        <NewArrivalsHeader />
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}

/** Streamed while the new-arrivals request is in flight. */
export function NewArrivalsSkeleton() {
  return (
    <NewArrivalsSection>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {skeletonKeys.map((key) => (
          <div
            key={key}
            className="rounded-2xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="aspect-[3/2] animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
            <div className="space-y-2 px-1.5 pt-4 pb-2">
              <div className="h-5 w-20 animate-pulse rounded-full bg-slate-100 dark:bg-slate-800" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
              <div className="h-3 w-1/3 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
              <div className="h-9 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
            </div>
          </div>
        ))}
      </div>
    </NewArrivalsSection>
  );
}

export default async function NewArrivals() {
  let books: Book[] = [];
  let hasError = false;

  try {
    books = (await getNewArrivals()).slice(0, 6);
  } catch {
    hasError = true;
  }

  return (
    <NewArrivalsSection>
      {hasError ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-base font-semibold text-[#131B3F] dark:text-white">
            Could not load new arrivals
          </p>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            Make sure the API server is running on port 8000, then reload
            this page.
          </p>
          <ReloadButton className="mt-5 rounded-lg bg-[#131B3F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#202A55] dark:bg-white dark:text-[#131B3F] dark:hover:bg-slate-200" />
        </div>
      ) : books.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-base font-semibold text-[#131B3F] dark:text-white">
            The shelf is empty
          </p>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            Be the first — add a book to the library.
          </p>
          <Link
            href="/add-Books"
            className="mt-5 inline-flex rounded-lg bg-[#131B3F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#202A55] dark:bg-white dark:text-[#131B3F] dark:hover:bg-slate-200"
          >
            Add a book
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book, index) => {
            const art = covers[index % covers.length];
            const title = book.title?.trim() || "Untitled";
            const bookId = book._id ?? book.id ?? String(index);
            const cover = book.imageUrl?.trim() || book.image?.trim() || "";
            const category =
              book.genre?.trim() || book.category?.trim() || "Others";
            const detailsHref = `/all-books/${bookId}`;

            return (
              <article
                key={bookId}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 transition-shadow hover:shadow-[0_12px_30px_-18px_rgba(15,23,42,0.45)] dark:border-slate-800 dark:bg-slate-900"
              >
                {/* Cover — links to the details page */}
                <Link
                  href={detailsHref}
                  aria-label={`View details for ${title}`}
                  className={cn(
                    "relative block aspect-[3/2] overflow-hidden rounded-xl",
                    art.cover
                  )}
                >
                  <CoverArt shape={art.shape} title={title} ink={art.ink} />
                  {cover ? (
                    <ImageCard
                      src={cover}
                      alt={`Cover of ${title}`}
                      className="z-20"
                    />
                  ) : null}
                </Link>

                {/* Meta */}
                <div className="flex flex-1 flex-col px-1.5 pt-3 pb-1">
                  <span className="inline-flex w-fit items-center rounded-full bg-[#EEF1FE] px-2.5 py-1 text-[11px] font-medium text-[#3B56F5] dark:bg-[#2f44f5]/15 dark:text-[#a9b4ff]">
                    {category}
                  </span>

                  <h3
                    style={{
                      fontFamily: "var(--font-body), Inter, sans-serif",
                    }}
                    className="mt-2.5 text-[15px] leading-snug font-semibold text-[#131B3F] dark:text-white"
                  >
                    <Link
                      href={detailsHref}
                      className="hover:underline hover:underline-offset-2"
                    >
                      {title}
                    </Link>
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    by {book.author?.trim() || "Unknown author"}
                  </p>

                  <Link
                    href={detailsHref}
                    className="mt-3 flex h-9 w-full items-center justify-center rounded-lg bg-[#131B3F] text-[13px] font-semibold text-white transition-colors hover:bg-[#202A55] dark:bg-white dark:text-[#131B3F] dark:hover:bg-slate-200"
                  >
                    View Details
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </NewArrivalsSection>
  );
}
```

### `src/components/shared/ImageCard.tsx`

```tsx
"use client";

import Image from "next/image";

import { cn } from "@/lib/utils";
import type { ImageCardProps } from "@/types";

/**
 * Shared image card — always renders Next.js `<Image>` (never a plain `<img>`).
 * Fills its positioned parent (`relative` + explicit size/aspect) and crops with
 * `object-cover`. Reuse everywhere instead of re-writing image markup per file.
 */
export default function ImageCard({
    src,
    alt,
    sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw",
    className,
    priority = false,
    hideOnError = true,
}: ImageCardProps) {
    return (
        <Image
            src={src}
            alt={alt}
            fill
            sizes={sizes}
            priority={priority}
            className={cn("object-cover", className)}
            onError={
                hideOnError
                    ? (event) => {
                          event.currentTarget.style.display = "none";
                      }
                    : undefined
            }
        />
    );
}
```

### `src/components/shared/ReloadButton.tsx`

```tsx
"use client";

import type { ReactNode } from "react";

type ReloadButtonProps = {
    className?: string;
    children?: ReactNode;
};

/**
 * The app's "Try again" affordance: reloads the current document.
 * Kept as a tiny Client Component so Server Components can render it without
 * passing an event handler across the RSC boundary.
 */
export default function ReloadButton({
    className,
    children = "Try again",
}: ReloadButtonProps) {
    return (
        <button
            type="button"
            onClick={() => window.location.reload()}
            className={className}
        >
            {children}
        </button>
    );
}
```

### `src/components/all-books/AllBooksGrid.tsx`

```tsx
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import CoverArt from "@/components/shared/CoverArt";
import ImageCard from "@/components/shared/ImageCard";
import { Button } from "@/components/ui/button";
import type { Book, BookFilter } from "@/types";

const FILTERS: readonly BookFilter[] = [
    "All",
    "Fiction",
    "Science",
    "History",
    "Kids",
    "Others",
];

/** Maps a book's category onto one of the filter pills shown above the grid. */
const filterOf = (category?: string): BookFilter => {
    switch ((category ?? "").trim().toLowerCase()) {
        case "fiction":
            return "Fiction";
        case "science":
            return "Science";
        case "history":
            return "History";
        case "children":
        case "kids":
        case "kid":
            return "Kids";
        default:
            return "Others";
    }
};

/** Flat artwork used when a book has no cover image of its own. */
const covers = [
    { cover: "bg-[#3B4EF5]", ink: "text-white", shape: "circle" },
    { cover: "bg-[#F9C49B]", ink: "text-[#7A3A12]", shape: "bars" },
    { cover: "bg-[#A6E3C6]", ink: "text-[#0E3D2C]", shape: "circle" },
    { cover: "bg-[#FBD24D]", ink: "text-[#4A3A0B]", shape: "circle" },
    { cover: "bg-[#171A2E]", ink: "text-white", shape: "bars" },
    { cover: "bg-[#C9CBFA]", ink: "text-[#1E2270]", shape: "circle" },
] as const;

type AllBooksGridProps = {
    books: Book[];
};

/**
 * Interactive category filter + shelf grid. The book list itself is fetched
 * and cached on the server and passed in as a serializable prop.
 */
export default function AllBooksGrid({ books }: AllBooksGridProps) {
    const [active, setActive] = useState<BookFilter>("All");

    const visibleBooks = useMemo(
        () =>
            active === "All"
                ? books
                : books.filter(
                      (book) =>
                          filterOf(book.genre ?? book.category) === active
                  ),
        [books, active]
    );

    return (
        <>
            {/* Category pills */}
            <div
                role="group"
                aria-label="Filter books by category"
                className="mt-7 flex flex-wrap gap-2"
            >
                {FILTERS.map((filter) => {
                    const isActive = active === filter;
                    return (
                        <Button
                            key={filter}
                            type="button"
                            aria-pressed={isActive}
                            onClick={() => setActive(filter)}
                            className={cn(
                                "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                                isActive
                                    ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900"
                                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                            )}
                        >
                            {filter}
                        </Button>
                    );
                })}
            </div>

            {/* Results */}
            <div className="mt-8">
                {visibleBooks.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
                        <p className="text-base font-semibold text-slate-900 dark:text-white">
                            No books here yet
                        </p>
                        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                            {active === "All"
                                ? "Be the first — add a book to the shelf."
                                : `Nothing in ${active} yet. Try another category.`}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
                        {visibleBooks.map((book, index) => {
                            const art = covers[index % covers.length];
                            const title = book.title?.trim() || "Untitled";
                            const bookId =
                                book._id ?? book.id ?? String(index);
                            const cover =
                                book.imageUrl?.trim() ||
                                book.image?.trim() ||
                                "";
                            const category =
                                book.genre?.trim() ||
                                book.category?.trim() ||
                                "Others";
                            const detailsHref = `/all-books/${bookId}`;

                            return (
                                <article
                                    key={bookId}
                                    className="flex h-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white transition-shadow hover:shadow-[0_12px_30px_-18px_rgba(15,23,42,0.45)] dark:border-slate-800 dark:bg-slate-900"
                                >
                                    {/* Cover — image, category pill, bottom overlay, links to details */}
                                    <Link
                                        href={detailsHref}
                                        aria-label={`View details for ${title}`}
                                        className={cn(
                                            "relative block aspect-[4/3] w-full overflow-hidden",
                                            cover ? "" : art.cover
                                        )}
                                    >
                                        <span className="absolute top-3 left-3 z-30 inline-flex items-center rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-slate-900 dark:bg-slate-900/90 dark:text-white">
                                            {category}
                                        </span>

                                        {cover ? (
                                            <ImageCard
                                                src={cover}
                                                alt={`Cover of ${title}`}
                                            />
                                        ) : (
                                            <CoverArt
                                                shape={art.shape}
                                                title=""
                                                ink={art.ink}
                                            />
                                        )}
                                    </Link>

                                    {/* Full-width blue action button */}
                                    <div className="mt-auto p-3">
                                        <Link
                                            href={detailsHref}
                                            className="flex h-10 w-full items-center justify-center rounded-lg bg-blue-600 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                                        >
                                            Details
                                        </Link>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </div>
        </>
    );
}
```

### `src/components/all-books/BookBorrowPanel.tsx`

```tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { toast } from "react-hot-toast";
import type { Book, BorrowRecord } from "@/types";

const BORROW_URL = `${process.env.NEXT_PUBLIC_SERVER_URI}/borrow-book`;
const RETURN_URL = `${process.env.NEXT_PUBLIC_SERVER_URI}/return-book`;

const toNumber = (value: number | string | undefined): number | null => {
    if (value === undefined || value === null || value === "") return null;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
};

/** Tapping the button on a book the reader already holds just toasts them. */
const alreadyBorrowedToast = () =>
    toast("You have already borrowed this book — one copy per reader.", {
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

/**
 * Per-reader part of the book page: current loan, copies left and the
 * borrow/return actions. Everything else on the page is server-rendered.
 */
export default function BookBorrowPanel({
    id,
    book,
    initialBorrow,
    user,
}: BookBorrowPanelProps) {
    const router = useRouter();

    const totalCopies = toNumber(book.copies);
    const initialLeft =
        toNumber(book.copiesLeft) ??
        (totalCopies !== null
            ? Math.max(totalCopies - (toNumber(book.borrowed) ?? 0), 0)
            : null);

    const [leftCopies, setLeftCopies] = useState<number | null>(initialLeft);
    const [activeBorrow, setActiveBorrow] =
        useState<BorrowRecord | null>(initialBorrow);
    const [isBorrowing, setIsBorrowing] = useState(false);
    const [isReturning, setIsReturning] = useState(false);

    const addedBy =
        book.userName?.trim() || book.added_by?.trim() || "BookNook reader";
    const addedByEmail = book.userEmail?.trim() || "";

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

            setLeftCopies((current) =>
                current !== null ? Math.max(current - 1, 0) : null
            );

            const borrowId =
                data && typeof data === "object" && "borrowId" in data
                    ? String((data as { borrowId: unknown }).borrowId)
                    : "";
            setActiveBorrow({
                _id: borrowId,
                bookId: id,
                userEmail: user.email,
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
            setIsBorrowing(false);
        }
    };

    const handleReturn = async () => {
        if (!user?.email || !activeBorrow?._id || isReturning) return;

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

            setLeftCopies((current) =>
                current !== null
                    ? Math.min(current + 1, totalCopies ?? current + 1)
                    : null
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
            setIsReturning(false);
        }
    };

    return (
        <>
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
        </>
    );
}
```

### `src/components/my-books/MyBooksClient.tsx`

```tsx
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";

import type { Book } from "@/types";
import ImageCard from "@/components/shared/ImageCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

/** Flat cover colors used when a book has no cover image of its own. */
const covers = [
  "bg-[#5F958F]",
  "bg-[#B07C6E]",
  "bg-[#A89049]",
  "bg-[#8C93DC]",
];

const bookId = (book: Book) => String(book._id ?? book.id ?? "");

/** Editable fields shown in the edit dialog. */
type EditForm = {
  title: string;
  author: string;
  category: string;
  copies: string;
  imageUrl: string;
  description: string;
};

const emptyEditForm: EditForm = {
  title: "",
  author: "",
  category: "",
  copies: "",
  imageUrl: "",
  description: "",
};

const fieldClass =
  "rounded-lg dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100";

type MyBooksClientProps = {
  initialBooks: Book[];
};

/**
 * Interactive shelf: edit/delete dialogs and the resulting table updates.
 * The initial list is loaded from MongoDB by the Server Component.
 */
export default function MyBooksClient({ initialBooks }: MyBooksClientProps) {
  const [books, setBooks] = useState<Book[]>(initialBooks);
  const [pendingDelete, setPendingDelete] = useState<Book | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Edit dialog state. `editingId` doubles as "dialog open".
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EditForm>(emptyEditForm);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const openEdit = (book: Book) => {
    const copies = book.copies;
    setEditingId(bookId(book));
    setEditForm({
      title: book.title?.trim() ?? "",
      author: book.author?.trim() ?? "",
      category: book.genre?.trim() || book.category?.trim() || "Others",
      copies:
        copies !== undefined && copies !== null && String(copies).trim() !== ""
          ? String(copies)
          : "",
      imageUrl: book.imageUrl?.trim() || book.image?.trim() || "",
      description: book.description ?? "",
    });
    setSaveError(null);
  };

  const closeEdit = () => {
    if (isSaving) return;
    setEditingId(null);
    setSaveError(null);
  };

  const updateField =
    (field: keyof EditForm) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.target.value;
      setEditForm((current) => ({ ...current, [field]: value }));
    };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingId || isSaving) return;

    setSaveError(null);

    const title = editForm.title.trim();
    const author = editForm.author.trim();
    if (!title || !author) {
      setSaveError("Title and author are required.");
      return;
    }

    // Copies is optional; empty keeps the current value. Otherwise it must
    // be a number of 0 or more.
    const payload: Record<string, unknown> = {
      title,
      author,
      category: editForm.category.trim() || "Others",
      imageUrl: editForm.imageUrl.trim(),
      description: editForm.description.trim(),
    };
    const copiesRaw = editForm.copies.trim();
    if (copiesRaw !== "") {
      const copies = Number(copiesRaw);
      if (!Number.isFinite(copies) || copies < 0) {
        setSaveError("Copies must be a number of 0 or more.");
        return;
      }
      payload.copies = copies;
    }

    const id = editingId;
    setIsSaving(true);

    try {
      // Save edited data to OUR database; server only updates THIS user's books.
      const res = await fetch(`/api/books/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data: unknown = await res.json().catch(() => null);
      if (!res.ok) {
        const message =
          data && typeof data === "object" && "message" in data
            ? String((data as { message: unknown }).message)
            : "";
        throw new Error(message || `Request failed: ${res.status}`);
      }

      const updated = (data ?? {}) as Book;
      setBooks((current) =>
        current.map((book) =>
          bookId(book) === id ? { ...book, ...updated } : book
        )
      );
      setEditingId(null);
      setSaveError(null);
    } catch (error) {
      // Keep the dialog open with the user's edits so they can retry.
      setSaveError(
        error instanceof Error ? error.message : "Could not save changes."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;

    const id = bookId(pendingDelete);
    setIsDeleting(true);

    try {
      // Delete from OUR database; server only removes books matching this user.
      const res = await fetch(`/api/books/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);

      setBooks((current) => current.filter((book) => bookId(book) !== id));
      setPendingDelete(null);
    } catch {
      // Keep the dialog open so the user can retry.
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      {books.length === 0 ? (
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
              const cover = book.imageUrl?.trim() || book.image?.trim() || "";

              return (
                <TableRow key={id || index}>
                  <TableCell className="pl-6 py-4">
                    <div
                      className={`relative h-14 w-11 overflow-hidden rounded-lg ${
                        covers[index % covers.length]
                      }`}
                    >
                      {cover ? (
                        <ImageCard src={cover} alt={`Cover of ${title}`} />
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
                        onClick={() => openEdit(book)}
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

      {/* Edit book */}
      <Dialog
        open={editingId !== null}
        onOpenChange={(open) => {
          if (!open) closeEdit();
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="max-h-[90vh] gap-0 overflow-y-auto rounded-3xl p-8 sm:max-w-lg"
        >
          <DialogHeader className="gap-0">
            <DialogTitle className="text-[26px] leading-tight font-bold text-slate-900 dark:text-white">
              Edit book
            </DialogTitle>
            <DialogDescription className="mt-3 text-[15px] leading-relaxed text-slate-500 dark:text-slate-400">
              Change anything below, then save. Changes are stored in the
              database.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="mt-6 flex flex-col gap-4">
            <div className="space-y-2">
              <Label
                htmlFor="edit-title"
                className="text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Book Title <span className="text-[#B4552D]">*</span>
              </Label>
              <Input
                id="edit-title"
                name="title"
                required
                value={editForm.title}
                onChange={updateField("title")}
                placeholder="e.g. The Quiet Orchard"
                className={`${fieldClass} h-11`}
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="edit-author"
                className="text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Author <span className="text-[#B4552D]">*</span>
              </Label>
              <Input
                id="edit-author"
                name="author"
                required
                value={editForm.author}
                onChange={updateField("author")}
                placeholder="e.g. Anika Rahman"
                className={`${fieldClass} h-11`}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label
                  htmlFor="edit-category"
                  className="text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  Category
                </Label>
                <Input
                  id="edit-category"
                  name="category"
                  value={editForm.category}
                  onChange={updateField("category")}
                  placeholder="e.g. Fiction"
                  className={`${fieldClass} h-11`}
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="edit-copies"
                  className="text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  Total Copies
                </Label>
                <Input
                  id="edit-copies"
                  name="copies"
                  type="number"
                  min="0"
                  step="1"
                  value={editForm.copies}
                  onChange={updateField("copies")}
                  placeholder="Leave empty to keep"
                  className={`${fieldClass} h-11`}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="edit-imageUrl"
                className="text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Image URL
              </Label>
              <Input
                id="edit-imageUrl"
                name="imageUrl"
                type="url"
                value={editForm.imageUrl}
                onChange={updateField("imageUrl")}
                placeholder="https://example.com/image.jpg"
                className={`${fieldClass} h-11`}
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="edit-description"
                className="text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Short Description
              </Label>
              <Textarea
                id="edit-description"
                name="description"
                value={editForm.description}
                onChange={updateField("description")}
                placeholder="What is this book about?"
                className={`${fieldClass} min-h-24 resize-none`}
              />
            </div>

            {saveError ? (
              <p
                role="alert"
                className="rounded-lg bg-[#FDECEC] px-3 py-2 text-sm font-medium text-[#D92D20] dark:bg-[#D92D20]/15 dark:text-[#F97066]"
              >
                {saveError}
              </p>
            ) : null}

            <div className="mt-2 flex flex-row items-center justify-start gap-3">
              <Button
                type="submit"
                disabled={isSaving}
                className="h-12 flex-1 rounded-lg bg-[#3B4EF5] px-8 text-base font-bold text-white hover:bg-[#2f44f5] disabled:opacity-60"
              >
                {isSaving ? "Saving..." : "Save changes"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={closeEdit}
                disabled={isSaving}
                className="h-12 rounded-lg border-slate-200 px-8 text-base font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
```

### `src/components/my-borrows/MyBorrowsClient.tsx`

```tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { toast } from "react-hot-toast";

import type { BorrowRowView } from "@/types";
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

const RETURN_URL = `${process.env.NEXT_PUBLIC_SERVER_URI}/return-book`;

/** Flat cover colors used when a book has no cover image of its own. */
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

type MyBorrowsClientProps = {
  initialRows: BorrowRowView[];
};

/**
 * Interactive loans table. Rows (including formatted dates) are prepared on
 * the server; returning a book removes its row without a refetch.
 */
export default function MyBorrowsClient({
  initialRows,
}: MyBorrowsClientProps) {
  const [borrows, setBorrows] = useState<BorrowRowView[]>(initialRows);
  const [returningId, setReturningId] = useState<string | null>(null);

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

  if (borrows.length === 0) {
    return (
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
    );
  }

  return (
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
  );
}
```

### `src/components/add-books/AddBookForm.tsx`

```tsx
"use client";

import { useState, type FormEvent } from "react";
import { ArrowLeft, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";

import type { BookCategory } from "@/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import getTokenFormClient from "@/lib/getTokenFormClient";

const categoryLabels: Record<BookCategory, string> = {
  Fiction: "Fiction",
  "Non-fiction": "Non-fiction",
  Science: "Science",
  History: "History",
  Biography: "Biography",
  Children: "Kids",
};

const fieldClass =
  "rounded-lg border-[#E3DDD0] bg-[#FCFBF8] text-[#1A1A1A] placeholder:text-[#8A8478] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500";

export type AddBookUser = {
  name: string;
  email: string;
  image: string;
} | null;

type AddBookFormProps = {
  user: AddBookUser;
};

/**
 * The add-book form. The signed-in user is resolved on the server and passed
 * in; the actual submit still runs in the browser so the JWT can be attached
 * to the external API request.
 */
export default function AddBookForm({ user }: AddBookFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!user) {
      toast.error("Log in to add a book");
      router.push("/login");
      return;
    }

    const formElement = event.currentTarget;
    const formData = new FormData(formElement);

    // ✅ সার্ভারে পাঠানোর জন্য পেলোড
    const payload = {
      ...Object.fromEntries(formData.entries()),
      userEmail: user.email,
      userName: user.name || "",
    };

    setIsSubmitting(true);

    try {
      // ✅ ফাংশন হিসেবে কল করুন
      const token = await getTokenFormClient();

      // ✅ Express সার্ভারের সঠিক URL দিন
      const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URI}/add-book`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => null);
      console.log(data);

      if (!res.ok) {
        throw new Error(data?.message || "Could not add the book");
      }

      toast.success(`Book added by ${user.name || "you"}!`);
      formElement.reset();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not add the book"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex-1 bg-[#F9F6F0] px-4 py-12 md:py-16 dark:bg-slate-950">
      <div className="mx-auto w-full max-w-3xl">
        <h1 className="text-4xl font-bold tracking-tight text-[#1A1A1A] md:text-5xl dark:text-slate-100">
          Add a Book
        </h1>
        <p className="mt-3 text-base text-[#5A554A] dark:text-slate-400">
          Share a book with the BookNook community.
        </p>

        <Card className="mt-10 w-full overflow-hidden rounded-2xl border-[#E8E2D5] bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          {user ? (
            <div className="flex items-center gap-3 border-b border-[#F1ECE3] dark:border-slate-800 px-6 py-4 md:px-8">
              <Avatar className="size-10 border border-[#E8E2D5] dark:border-slate-700">
                <AvatarImage src={user.image || ""} alt={user.name || "User"} />
                <AvatarFallback className="bg-[#F1F6F2] font-semibold text-[#114D3B] dark:bg-slate-800 dark:text-slate-200">
                  {user.name?.charAt(0).toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#1A1A1A] dark:text-slate-100">
                  {user.name || "Unnamed user"}
                </p>
                <p className="truncate text-xs text-[#8A8478] dark:text-slate-400">{user.email}</p>
              </div>
            </div>
          ) : null}

          <div className="p-6 md:p-8">
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2 space-y-2">
                  <Label htmlFor="title" className="text-sm font-semibold text-[#2B2B2B] dark:text-slate-200">
                    Book Title <span className="text-[#B4552D] dark:text-orange-400">*</span>
                  </Label>
                  <Input
                    id="title"
                    name="title"
                    required
                    placeholder="e.g. The Quiet Orchard"
                    className={`${fieldClass} h-11`}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="author" className="text-sm font-semibold text-[#2B2B2B] dark:text-slate-200">
                    Author <span className="text-[#B4552D] dark:text-orange-400">*</span>
                  </Label>
                  <Input
                    id="author"
                    name="author"
                    required
                    placeholder="e.g. Anika Rahman"
                    className={`${fieldClass} h-11`}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category" className="text-sm font-semibold text-[#2B2B2B] dark:text-slate-200">
                    Category <span className="text-[#B4552D] dark:text-orange-400">*</span>
                  </Label>
                  <Select name="category" defaultValue="Fiction">
                    <SelectTrigger id="category" className={`${fieldClass} h-11`}>
                      <SelectValue>
                        {(value) => categoryLabels[value as string] ?? "Fiction"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(categoryLabels).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="copies" className="text-sm font-semibold text-[#2B2B2B] dark:text-slate-200">
                    Total Copies <span className="text-[#B4552D] dark:text-orange-400">*</span>
                  </Label>
                  <Input
                    id="copies"
                    name="copies"
                    type="number"
                    min="1"
                    required
                    defaultValue="1"
                    className={`${fieldClass} h-11`}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="imageUrl" className="text-sm font-semibold text-[#2B2B2B] dark:text-slate-200">
                    Image URL <span className="text-[#B4552D] dark:text-orange-400">*</span>
                  </Label>
                  <Input
                    id="imageUrl"
                    name="imageUrl"
                    type="url"
                    required
                    placeholder="https://example.com/image.jpg"
                    className={`${fieldClass} h-11`}
                  />
                </div>

                <div className="sm:col-span-2 space-y-2">
                  <Label htmlFor="description" className="text-sm font-semibold text-[#2B2B2B] dark:text-slate-200">
                    Short Description
                  </Label>
                  <Textarea
                    id="description"
                    name="description"
                    placeholder="What is this book about?"
                    className={`${fieldClass} min-h-28 resize-none`}
                  />
                </div>
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                  className="h-11 rounded-lg border-[#E3DDD0] text-[#5A554A] hover:bg-[#F7F4ED] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                >
                  <ArrowLeft className="mr-2 size-4" aria-hidden="true" />
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-11 rounded-lg bg-[#114D3B] px-8 font-semibold text-white hover:bg-[#0C382B] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Save className="mr-2 size-4" aria-hidden="true" />
                  {isSubmitting ? "Adding..." : "Add Book"}
                </Button>
              </div>
            </form>
          </div>
        </Card>
      </div>
    </main>
  );
}
```

### `src/components/profile/ProfileClient.tsx`

```tsx
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { toast } from "react-hot-toast";

import { authClient } from "@/lib/auth-client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Profile fields the page needs; resolved from the session on the server. */
export type ProfileUser = {
  name: string;
  email: string;
  image: string;
};

type ProfileClientProps = {
  initialUser: ProfileUser | null;
};

/**
 * Account details and the edit / logout actions. The initial user is read from
 * the better-auth session in the Server Component, so this file only owns the
 * interactive editing state.
 */
export default function ProfileClient({ initialUser }: ProfileClientProps) {
  const router = useRouter();

  const [user, setUser] = useState<ProfileUser | null>(initialUser);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [name, setName] = useState("");
  const [image, setImage] = useState("");

  if (!user) {
    return (
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Profile</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            You need to log in to view your profile.
          </p>
          <Button
            className="mt-6 w-full bg-indigo-600 text-white hover:bg-indigo-700 sm:w-auto"
            nativeButton={false}
            render={<Link href="/login" />}
          >
            Go to Login
          </Button>
        </div>
      </main>
    );
  }

  const handleEdit = () => {
    setName(user.name || "");
    setImage(user.image || "");
    setIsEditing(true);
  };

  const handleCancel = () => {
    setName(user.name || "");
    setImage(user.image || "");
    setIsEditing(false);
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await authClient.signOut();
      toast.success("Logged out successfully");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Failed to log out");
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedImage = image.trim();

    if (!trimmedName) {
      toast.error("Name is required");
      return;
    }

    setIsSaving(true);
    try {
      const { error } = await authClient.updateUser({
        name: trimmedName,
        image: trimmedImage || undefined,
      });

      if (error) {
        toast.error(error.message || "Failed to update profile");
        return;
      }

      // Keep the rendered details in sync with the saved session, then refresh
      // so server-rendered layouts see the new name / image too.
      setUser((current) =>
        current
          ? {
              ...current,
              name: trimmedName,
              image: trimmedImage || current.image,
            }
          : current
      );
      toast.success("Profile updated");
      setIsEditing(false);
      router.refresh();
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="flex flex-1 justify-center bg-slate-50 px-3 py-8 sm:px-4 sm:py-12 lg:px-6 dark:bg-slate-950">
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-indigo-600 sm:text-sm dark:text-indigo-400">
              Account
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              My Profile
            </h1>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            {!isEditing && (
              <Button
                type="button"
                variant="outline"
                className="w-full border-slate-300 text-black hover:bg-slate-100 hover:text-black sm:w-auto dark:border-slate-700 dark:text-white dark:hover:bg-slate-800 dark:hover:text-white"
                onClick={handleEdit}
              >
                Edit Profile
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              className="w-full border-slate-300 text-red-600 hover:bg-red-50 hover:text-red-700 sm:w-auto dark:border-slate-700 dark:text-red-400 dark:hover:bg-red-500/10 dark:hover:text-red-300"
              onClick={handleLogout}
              disabled={isLoggingOut || isSaving}
            >
              <LogOut className="size-4" aria-hidden="true" />
              {isLoggingOut ? "Logging out..." : "Log out"}
            </Button>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3 sm:mt-8 sm:gap-4">
          <Avatar className="size-14 shrink-0 border border-slate-200 sm:size-16 dark:border-slate-700">
            <AvatarImage src={(isEditing ? image : user.image) || ""} alt={user.name || "User"} />
            <AvatarFallback className="bg-indigo-100 text-indigo-600 text-base font-medium sm:text-lg dark:bg-indigo-950 dark:text-indigo-300">
              {(isEditing ? name : user.name)?.charAt(0).toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-slate-900 sm:text-lg dark:text-white">
              {user.name}
            </p>
            <p className="break-all text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
          </div>
        </div>

        {isEditing ? (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4 sm:mt-8">
            <div className="min-w-0">
              <Label htmlFor="profile-name" className="mb-1.5 text-slate-700 dark:text-slate-200">
                Name
              </Label>
              <Input
                id="profile-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="h-11 border-slate-300 bg-white sm:h-10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                placeholder="Your name"
                required
              />
            </div>

            <div className="min-w-0">
              <Label htmlFor="profile-image" className="mb-1.5 text-slate-700 dark:text-slate-200">
                Profile Image URL
              </Label>
              <Input
                id="profile-image"
                value={image}
                onChange={(event) => setImage(event.target.value)}
                className="h-11 border-slate-300 bg-white sm:h-10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                placeholder="https://..."
              />
            </div>

            <div className="rounded-lg border border-slate-200 p-3 sm:p-4 dark:border-slate-800">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Email
              </p>
              <p className="mt-1 break-all text-sm text-slate-900 dark:text-white">
                {user.email || "Not provided"}
              </p>
            </div>

            <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:items-center sm:gap-3">
              <Button
                type="submit"
                className="h-11 w-full bg-indigo-600 text-white hover:bg-indigo-700 sm:h-10 sm:w-auto"
                disabled={isSaving}
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-11 w-full border-slate-300 text-black hover:bg-slate-100 hover:text-black sm:h-10 sm:w-auto dark:border-slate-700 dark:text-white dark:hover:bg-slate-800 dark:hover:text-white"
                onClick={handleCancel}
                disabled={isSaving}
              >
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <dl className="mt-6 space-y-4 sm:mt-8">
            <div className="rounded-lg border border-slate-200 p-3 sm:p-4 dark:border-slate-800">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Name
              </dt>
              <dd className="mt-1 break-words text-sm text-slate-900 dark:text-white">
                {user.name || "Not provided"}
              </dd>
            </div>
            <div className="rounded-lg border border-slate-200 p-3 sm:p-4 dark:border-slate-800">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Email
              </dt>
              <dd className="mt-1 break-all text-sm text-slate-900 dark:text-white">
                {user.email || "Not provided"}
              </dd>
            </div>
          </dl>
        )}
      </div>
    </main>
  );
}
```

### `src/components/ui/label.tsx`

```tsx
import * as React from "react"
import { cn } from "cn"

function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        "flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Label }
```

### `src/components/ui/table.tsx`

```tsx
import * as React from "react"
import { cn } from "cn"

function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div
      data-slot="table-container"
      className="relative w-full overflow-x-auto"
    >
      <table
        data-slot="table"
        className={cn("w-full caption-bottom text-sm", className)}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("[&_tr]:border-b", className)}
      {...props}
    />
  )
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  )
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "border-t bg-muted/50 font-medium [&>tr]:last:border-b-0",
        className
      )}
      {...props}
    />
  )
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-b transition-colors hover:bg-muted/50 has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted",
        className
      )}
      {...props}
    />
  )
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-10 px-2 text-left align-middle font-medium whitespace-nowrap text-foreground [&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props}
    />
  )
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props}
    />
  )
}

function TableCaption({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("mt-4 text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}
```

### `src/lib/session.ts`

```ts
/**
 * Server-side session helpers. Resolve the currently logged-in user into the
 * shapes the app needs (a canonical identity for matching books, and the
 * profile fields for server-rendered headers).
 *
 * Identity comes from the better-auth session (never from client-sent fields),
 * so a book's stored identity always equals what the user had when adding it.
 */

import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import type { UserIdentity } from "@/lib/user-identity";

/** Better-auth user plus our optional `username` additional field. */
type SessionUser = {
    name?: string | null;
    email?: string | null;
    image?: string | null;
    username?: string | null;
};

/** Session user fields safe to hand to Client Components. */
export type CurrentUser = {
    name: string;
    email: string;
    image: string;
    username: string;
};

/** Current user (name, email, image, username), or `null` when logged out. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
    const session = await auth.api.getSession({ headers: await headers() });
    const user = session?.user as SessionUser | undefined;
    if (!user) return null;

    return {
        name: user.name ?? "",
        email: user.email ?? "",
        image: user.image ?? "",
        username: user.username ?? "",
    };
}

/** Current user identity, or `null` when not logged in. */
export async function getCurrentIdentity(): Promise<UserIdentity | null> {
    const user = await getCurrentUser();
    if (!user) return null;

    return {
        name: user.name.trim(),
        username: user.username.trim(),
        email: user.email.trim(),
    };
}
```

### `src/lib/books.ts`

```ts
/**
 * Server-side data layer for the public library API.
 *
 * These pages used to call the external API from the browser (client-side
 * `fetch` + `cache: "no-store"`), which meant Next.js could never cache
 * anything. Fetching here, on the server, lets Next.js cache each API
 * response and share it across users.
 *
 * Caching model (Next.js 16, Cache Components NOT enabled):
 *   cache: "force-cache"                     -> opt this request into caching
 *   next.revalidate = BOOKS_REVALIDATE_SECONDS -> stale-while-revalidate window
 *   next.tags = [BOOKS_CACHE_TAG]            -> on-demand invalidation via
 *                                               revalidateTag(BOOKS_CACHE_TAG, "max")
 *                                               from a Server Action / Route Handler
 */

import type { Book, BorrowRecord } from "@/types";

/** Shared book shape returned by the external library API (canonical: `@/types`). */
export type { Book };

const SERVER_URI = process.env.NEXT_PUBLIC_SERVER_URI ?? "";

/** Tag applied to every cached books response for on-demand invalidation. */
export const BOOKS_CACHE_TAG = "books";

/** Seconds a cached API response is reused before being revalidated. */
export const BOOKS_REVALIDATE_SECONDS = 60;

const asBookList = (data: unknown): Book[] =>
    Array.isArray(data) ? (data as Book[]) : [];

async function getCachedJson(url: string): Promise<unknown> {
    const res = await fetch(url, {
        cache: "force-cache",
        next: {
            revalidate: BOOKS_REVALIDATE_SECONDS,
            tags: [BOOKS_CACHE_TAG],
        },
    });
    if (!res.ok) throw new Error(`Request failed: ${res.status}`);
    return res.json();
}

/** GET {API}/all-books — full public shelf, cached. */
export async function getAllBooks(): Promise<Book[]> {
    return asBookList(await getCachedJson(`${SERVER_URI}/all-books`));
}

/** GET {API}/new-arrivals — latest additions, cached. */
export async function getNewArrivals(): Promise<Book[]> {
    return asBookList(await getCachedJson(`${SERVER_URI}/new-arrivals`));
}

/** GET {API}/popular-books — most borrowed titles, cached. */
export async function getPopularBooks(): Promise<Book[]> {
    return asBookList(await getCachedJson(`${SERVER_URI}/popular-books`));
}

/** Find one book in the cached public shelf. */
export async function getBookById(id: string): Promise<Book | null> {
    const books = await getAllBooks();
    return books.find((book) => String(book._id ?? book.id) === id) ?? null;
}

/**
 * GET {API}/my-borrows?email=… — private loans for one reader.
 * Never cached: this data belongs to a single signed-in user.
 */
export async function getBorrowsForEmail(email: string): Promise<BorrowRecord[]> {
    const res = await fetch(
        `${SERVER_URI}/my-borrows?email=${encodeURIComponent(email)}`,
        { cache: "no-store" }
    );
    if (!res.ok) throw new Error(`Request failed: ${res.status}`);

    const data: unknown = await res.json();
    return Array.isArray(data) ? (data as BorrowRecord[]) : [];
}
```

### `src/types/book.ts`

```ts
/**
 * Domain types for the book library.
 *
 * The app reads books from an external API (`NEXT_PUBLIC_SERVER_URI`) whose
 * payloads are loosely shaped, so every field is optional and numbers may
 * arrive either as `number` or numeric `string`. These types replace the
 * `Book` / `BorrowRecord` / `BorrowRow` shapes previously duplicated across
 * `src/app` and `src/components`.
 */

/** A number the API may return as `number`, numeric `string`, or omit. */
export type BookNumber = number | string;

/** Book category / genre label (e.g. "Fiction", "Science", "History"). */
export type BookCategory = string;

/** A book record as returned by the API. */
export type Book = {
    /** Mongo id. */
    _id?: string;
    /** Alternate id. */
    id?: string;
    title?: string;
    author?: string;
    category?: BookCategory;
    genre?: BookCategory;
    /** Cover image URL. */
    imageUrl?: string;
    /** Alternate cover image URL. */
    image?: string;
    description?: string;
    /** Total copies. */
    copies?: BookNumber;
    /** Copies currently borrowed. */
    borrowed?: BookNumber;
    /** Copies still available (when the API computes it). */
    copiesLeft?: BookNumber;
    /** Copy count as sent by the `my-books` endpoint. */
    leftCopies?: BookNumber;
    price?: BookNumber;
    year?: BookNumber;
    /** Display name of whoever added the book. */
    userName?: string;
    /** Display name of whoever added the book (alias of `userName`). */
    name?: string;
    /** Email of whoever added the book. */
    userEmail?: string;
    /** Email of whoever added the book (alias of `userEmail`). */
    email?: string;
    /** Username of whoever added the book. */
    username?: string;
    /** Alternate "added by" field (display name in `allBook`). */
    added_by?: string;
    /** Email of whoever added the book (`allBook` field). */
    added_email?: string;
    /** ISO timestamp of when the book was added (books added in-app). */
    addedAt?: string;
    /** Times this book has been borrowed (used by `popular-books`). */
    borrowCount?: number;
};

/** Stable id for a book, matching how the pages key links. */
export type BookId = string;

/** Filter pills on `/all-books`. */
export type BookFilter =
    | "All"
    | "Fiction"
    | "Science"
    | "History"
    | "Kids"
    | "Others";

/** A borrow record as returned by `my-borrows`. */
export type BorrowRecord = {
    _id?: string;
    id?: string;
    /** Book this loan refers to. */
    bookId?: string;
    /** Snapshot title stored on the loan. */
    bookTitle?: string;
    /** Borrower email. */
    userEmail?: string;
    /** Whether the book has been returned. */
    returned?: boolean;
    /** ISO timestamp of when the book was borrowed. */
    borrowedAt?: string;
    /** Borrower display name. */
    userName?: string;
};

/** A row rendered on `/my-borrows`. */
export type BorrowRow = {
    borrowId: string;
    /** Book this loan refers to, used to link the row to its details page. */
    bookId: BookId;
    title: string;
    cover: string;
    borrowedAt: Date | null;
    dueAt: Date | null;
};

/**
 * A loan row prepared on the server for `/my-borrows`.
 * Dates are formatted server-side so the HTML and the hydrated client agree.
 */
export type BorrowRowView = {
    borrowId: string;
    bookId: BookId;
    title: string;
    cover: string;
    borrowedAtLabel: string;
    dueAtLabel: string;
    overdue: boolean;
};

/** `my-borrows` + a held loan key, as tracked on `/all-books/[id]`. */
export type MyBorrowState = {
    key: string;
    record: BorrowRecord | null;
};

/** Fetch state for the book-details page. */
export type BookFetchState = {
    bookId: string;
    book: Book | null;
    failed: boolean;
};

/** Borrow request body sent to `borrow-book`. */
export type BorrowRequest = {
    bookId: string;
    userEmail: string;
    userName?: string | null;
};

/** Return request body sent to `return-book`. */
export type ReturnRequest = {
    borrowId: string;
};

/** `add-book` payload (multipart form fields, flattened to strings). */
export type AddBookPayload = {
    title: string;
    author: string;
    category: string;
    copies: string;
    imageUrl: string;
    description?: string;
    userName?: string;
    userEmail?: string;
    name?: string;
    username?: string;
    email?: string;
    [key: string]: string | undefined;
};

/** Number of days a borrowed book is due (`LOAN_DAYS` on `/my-borrows`). */
export type LoanDays = number;
```

