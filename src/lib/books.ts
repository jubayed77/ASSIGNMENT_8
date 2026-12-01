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

/** Shared book shape returned by the external library API. */
export type Book = {
    _id?: string;
    id?: string;
    title?: string;
    author?: string;
    category?: string;
    genre?: string;
    imageUrl?: string;
    image?: string;
    description?: string;
    copies?: number | string;
    borrowed?: number | string;
    copiesLeft?: number | string;
    borrowCount?: number;
    price?: number | string;
    year?: number | string;
    userName?: string;
    userEmail?: string;
    added_by?: string;
};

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
