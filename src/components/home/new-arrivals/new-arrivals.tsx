
import Link from "next/link";

import CoverArt from "@/components/shared/CoverArt";
import ImageCard from "@/components/shared/ImageCard";
import ReloadButton from "@/components/shared/ReloadButton";

import { cn } from "@/lib/utils";

import { getNewArrivals } from "@/lib/books";

import type { Book } from "@/types";

const covers = [
  { cover: "bg-[#3B4EF5]", ink: "text-white", shape: "circle" },
  { cover: "bg-[#F9C49B]", ink: "text-[#7A3A12]", shape: "bars" },
  { cover: "bg-[#A6E3C6]", ink: "text-[#0E3D2C]", shape: "circle" },
  { cover: "bg-[#FBD24D]", ink: "text-[#4A3A0B]", shape: "circle" },
  { cover: "bg-[#171A2E]", ink: "text-white", shape: "bars" },
  { cover: "bg-[#C9CBFA]", ink: "text-[#1E2270]", shape: "circle" },
] as const;

const skeletonKeys = ["s1", "s2", "s3", "s4", "s5", "s6"];

const GRID_CLASS = "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3";

function NewArrivalsHeader() {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">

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
        className="mb-1 inline-flex h-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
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

function ErrorState() {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center dark:border-slate-800 dark:bg-slate-900">
      <p className="text-base font-semibold text-[#131B3F] dark:text-white">
        Could not load new arrivals
      </p>
      <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
        Make sure the API server is running on port 8000, then reload this page.
      </p>
      <ReloadButton className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#131B3F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#202A55] dark:bg-white dark:text-[#131B3F] dark:hover:bg-slate-200" />
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center dark:border-slate-800 dark:bg-slate-900">
      <p className="text-base font-semibold text-[#131B3F] dark:text-white">
        The shelf is empty
      </p>
      <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
        Be the first — add a book to the library.
      </p>
      <Link
        href="/add-Books"
        className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#131B3F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#202A55] dark:bg-white dark:text-[#131B3F] dark:hover:bg-slate-200"
      >
        Add a book
      </Link>
    </div>
  );
}

export function NewArrivalsSkeleton() {
  return (
    <NewArrivalsSection>
      <div className={GRID_CLASS}>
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

  let content: React.ReactNode;
  if (hasError) {
    content = <ErrorState />;
  } else if (books.length === 0) {
    content = <EmptyState />;
  } else {
    content = (
      <div className={GRID_CLASS}>
        {books.map((book, index) => {
          const art = covers[index % covers.length];
          const title = book.title?.trim() || "Untitled";
          const bookId = book._id ?? book.id ?? String(index);
          const cover = book.imageUrl?.trim() || book.image?.trim() || "";
          const category = book.genre?.trim() || book.category?.trim() || "Others";
          const detailsHref = `/all-books/${bookId}`;

          return (
            <article
              key={bookId}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 transition-shadow hover:shadow-[0_12px_30px_-18px_rgba(15,23,42,0.45)] dark:border-slate-800 dark:bg-slate-900"
            >

              <Link
                href={detailsHref}
                aria-label={`View details for ${title}`}
                className={cn("relative block aspect-[3/2] overflow-hidden rounded-xl", art.cover)}
              >
                <CoverArt shape={art.shape} title={title} ink={art.ink} />
                {cover ? (
                  <ImageCard src={cover} alt={`Cover of ${title}`} className="z-20" />
                ) : null}
              </Link>

              <div className="flex flex-1 flex-col px-1.5 pt-3 pb-1">
                <span className="inline-flex w-fit items-center rounded-full bg-[#EEF1FE] px-2.5 py-1 text-[11px] font-medium text-[#3B56F5] dark:bg-[#2f44f5]/15 dark:text-[#a9b4ff]">
                  {category}
                </span>

                <h3
                  style={{ fontFamily: "var(--font-body), Inter, sans-serif" }}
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
                  className="mt-3 flex h-11 w-full items-center justify-center rounded-lg bg-[#131B3F] text-[13px] font-semibold text-white transition-colors hover:bg-[#202A55] dark:bg-white dark:text-[#131B3F] dark:hover:bg-slate-200"
                >
                  View Details
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    );
  }

  return <NewArrivalsSection>{content}</NewArrivalsSection>;
}
