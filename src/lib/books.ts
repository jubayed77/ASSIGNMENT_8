

import type { Book, BorrowRecord } from "@/types";

import getTokenFormServer from "@/lib/getTokenFormServer";

export type { Book };

const API_BASE_URL = (
    process.env.NEXT_PUBLIC_SERVER_URI ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:8000"
)
    .trim()
    .replace(/\/+$/, "");

export const BOOKS_CACHE_TAG = "books";

export const BOOKS_REVALIDATE_SECONDS = 60;

const asBookList = (data: unknown): Book[] =>
    Array.isArray(data) ? (data as Book[]) : [];

function publicHeaders(): Record<string, string> {
    return { "Content-Type": "application/json" };
}

async function authHeaders(context: string): Promise<Record<string, string>> {
    const token = await getTokenFormServer();

    if (!token) {
        const message =
            `Not authenticated: no JWT available for ${context}. ` +
            `Please log in again.`;
        console.error(`[books] ${message}`);
        throw new Error(message);
    }

    return {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
    };
}

/* ----------------------------------------------------------------- fetch */

/** Read a short text snippet of an error body for logging (best effort). */
async function safeBodyText(res: Response): Promise<string> {
    try {
        const text = await res.text();
        return text ? text.slice(0, 300) : "";
    } catch {
        return "";
    }
}

/** Options for {@link apiFetchJson} beyond the standard `RequestInit`. */
type ApiFetchOptions = {
    /**
     * `true` (default) attaches `Authorization: Bearer <jwt>` for a protected
     * endpoint. `false` marks a PUBLIC endpoint: no token is fetched and no
     * `Authorization` header is sent (only `Content-Type`).
     */
    requireAuth?: boolean;
};

/**
 * `fetch` + JSON with optional auth, network-error handling and non-2xx
 * handling. Logs the real reason to the console and throws an `Error` whose
 * message contains the URL, HTTP status and response body so callers can show
 * it.
 */
async function apiFetchJson(
    url: string,
    context: string,
    init: RequestInit = {},
    options: ApiFetchOptions = {}
): Promise<unknown> {
    // Public endpoints skip the token entirely; protected ones require it.
    const { requireAuth = true } = options;
    const headers = requireAuth ? await authHeaders(context) : publicHeaders();

    let res: Response;
    try {
        res = await fetch(url, {
            ...init,
            // Merge computed headers (auth + content type) with caller headers.
            headers: { ...headers, ...(init.headers as Record<string, string>) },
        });
    } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        const message = `Network error calling ${url}: ${reason}`;
        console.error(`[books] ${context} -> ${message}`);
        throw new Error(message);
    }

    if (!res.ok) {
        const body = await safeBodyText(res);
        const message =
            `Request failed for ${url}: ${res.status} ${res.statusText}` +
            (body ? ` — ${body}` : "");
        console.error(`[books] ${context} -> ${message}`);
        throw new Error(message);
    }

    try {
        return await res.json();
    } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        const message = `Invalid JSON from ${url}: ${reason}`;
        console.error(`[books] ${context} -> ${message}`);
        throw new Error(message);
    }
}

/* ------------------------------------------------------------ public API */

/**
 * GET {API}/all-books — full shelf, cached. (Only `/new-arrivals` and
 * `/popular-books` are treated as public here; `/all-books` behavior is
 * unchanged — a signed-in JWT is attached and required by this app.)
 */
export async function getAllBooks(): Promise<Book[]> {
    const data = await apiFetchJson(
        `${API_BASE_URL}/all-books`,
        "GET /all-books",
        {
            cache: "force-cache",
            next: {
                revalidate: BOOKS_REVALIDATE_SECONDS,
                tags: [BOOKS_CACHE_TAG],
            },
        }
    );
    return asBookList(data);
}

/**
 * GET {API}/new-arrivals — latest additions, cached. PUBLIC endpoint.
 *
 * "New Arrival Books" section. Fetched WITHOUT any `Authorization` header and
 * WITHOUT calling `getTokenFormServer`; only `Content-Type: application/json`
 * is sent. No login / JWT required.
 */
export async function getNewArrivals(): Promise<Book[]> {
    const data = await apiFetchJson(
        `${API_BASE_URL}/new-arrivals`,
        "GET /new-arrivals",
        {
            cache: "force-cache",
            next: {
                revalidate: BOOKS_REVALIDATE_SECONDS,
                tags: [BOOKS_CACHE_TAG],
            },
        },
        { requireAuth: false } // public section: no token
    );
    return asBookList(data);
}

/**
 * GET {API}/popular-books — most borrowed titles, cached. PUBLIC endpoint.
 *
 * "Top Most Read Books" / "Popular Books" section. Fetched WITHOUT any
 * `Authorization` header and WITHOUT calling `getTokenFormServer`; only
 * `Content-Type: application/json` is sent. No login / JWT required.
 */
export async function getPopularBooks(): Promise<Book[]> {
    const data = await apiFetchJson(
        `${API_BASE_URL}/popular-books`,
        "GET /popular-books",
        {
            cache: "force-cache",
            next: {
                revalidate: BOOKS_REVALIDATE_SECONDS,
                tags: [BOOKS_CACHE_TAG],
            },
        },
        { requireAuth: false } // public section: no token
    );
    return asBookList(data);
}

/** Find one book in the public shelf. */
export async function getBookById(id: string): Promise<Book | null> {
    const books = await getAllBooks();
    return books.find((book) => String(book._id ?? book.id) === id) ?? null;
}

/**
 * GET {API}/my-borrows?email=… — private loans for one reader.
 * Never cached: this data belongs to a single signed-in user. Requires JWT.
 */
export async function getBorrowsForEmail(email: string): Promise<BorrowRecord[]> {
    // `encodeURIComponent` so emails with `+`, `@`, etc. survive in the query.
    const url = `${API_BASE_URL}/my-borrows?email=${encodeURIComponent(email)}`;

    const data = await apiFetchJson(url, "GET /my-borrows", {
        cache: "no-store",
    });

    return Array.isArray(data) ? (data as BorrowRecord[]) : [];
}
