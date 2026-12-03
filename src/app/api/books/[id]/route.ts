

import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";

import { deleteBookForUser, updateBookForUser, type UpdateBookInput } from "@/lib/books-store";
import { getCurrentIdentity } from "@/lib/session";
import { BOOKS_CACHE_TAG } from "@/lib/books";

export const dynamic = "force-dynamic";

/**
 * A book changed in our DB. The shared `allBook` collection also backs the
 * public shelf (`/all-books`, `/all-books/[id]`, …) which caches fetches
 * under BOOKS_CACHE_TAG. Expire everything immediately so the next visit
 * re-reads fresh data instead of waiting out BOOKS_REVALIDATE_SECONDS.
 */
function revalidateBookViews(): void {
    // `{ expire: 0 }`: never serve stale; next request blocks for fresh data.
    revalidateTag(BOOKS_CACHE_TAG, { expire: 0 });
    // `/all-books` layout covers `/all-books` itself and every `/all-books/[id]`.
    revalidatePath("/all-books", "layout");
    revalidatePath("/my-books");
}

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
    const identity = await getCurrentIdentity();
    if (!identity) {
        return NextResponse.json({ message: "You must be logged in." }, { status: 401 });
    }

    let body: Record<string, unknown>;
    try {
        body = (await request.json()) as Record<string, unknown>;
    } catch {
        return NextResponse.json({ message: "Invalid JSON body." }, { status: 400 });
    }

    const title = typeof body.title === "string" ? body.title.trim() : "";
    const author = typeof body.author === "string" ? body.author.trim() : "";

    if (!title || !author) {
        return NextResponse.json({ message: "Title and author are required." }, { status: 400 });
    }

    let copies: number | undefined;
    if (body.copies !== undefined) {
        const raw = body.copies;
        const parsed =
            typeof raw === "number"
                ? raw
                : typeof raw === "string" && raw.trim() !== ""
                  ? Number(raw)
                  : Number.NaN;
        if (!Number.isFinite(parsed) || parsed < 0) {
            return NextResponse.json(
                { message: "Copies must be a number of 0 or more." },
                { status: 400 }
            );
        }
        copies = parsed;
    }

    const input: UpdateBookInput = {
        title,
        author,
        category: typeof body.category === "string" ? body.category : undefined,
        imageUrl: typeof body.imageUrl === "string" ? body.imageUrl : undefined,
        description: typeof body.description === "string" ? body.description : undefined,
        copies,
    };

    const { id } = await params;

    try {
        const book = await updateBookForUser(id, input, identity);
        if (!book) {
            return NextResponse.json({ message: "Book not found." }, { status: 404 });
        }
        revalidateBookViews();
        return NextResponse.json(book);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Could not update the book.";
        return NextResponse.json({ message }, { status: 500 });
    }
}

export async function DELETE(
    _request: Request,
    { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
    const identity = await getCurrentIdentity();
    if (!identity) {
        return NextResponse.json({ message: "You must be logged in." }, { status: 401 });
    }

    const { id } = await params;

    try {
        const removed = await deleteBookForUser(id, identity);
        if (!removed) {
            return NextResponse.json({ message: "Book not found." }, { status: 404 });
        }
        revalidateBookViews();
        return NextResponse.json({ ok: true });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Could not delete the book.";
        return NextResponse.json({ message }, { status: 500 });
    }
}
