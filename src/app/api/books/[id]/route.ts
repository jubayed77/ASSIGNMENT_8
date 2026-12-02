/**
 * Per-book endpoints, scoped to the currently logged-in user
 * (name + username + email match). See `@/lib/books-store`.
 *
 *   PATCH  /api/books/[id] -> edit one book and save changes to the database
 *   DELETE /api/books/[id] -> remove one book
 */

import { NextResponse } from "next/server";

import { deleteBookForUser, updateBookForUser, type UpdateBookInput } from "@/lib/books-store";
import { getCurrentIdentity } from "@/lib/session";

export const dynamic = "force-dynamic";

/** Edit one book owned by the current user; returns the saved book. */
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

    // Copies: optional; when present it must be a number >= 0.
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
        return NextResponse.json({ ok: true });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Could not delete the book.";
        return NextResponse.json({ message }, { status: 500 });
    }
}
