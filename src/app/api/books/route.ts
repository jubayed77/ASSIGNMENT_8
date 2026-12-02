/**
 * Our own books API (MongoDB "BookLibrary".books), NOT the external library API.
 *
 *   POST /api/books  -> add a book for the logged-in user
 *   GET  /api/books  -> list ONLY books added by the logged-in user
 *
 * Identity (name + username + email) is read from the server session, then
 * stored on the book and matched back. See `@/lib/user-identity`.
 */

import { NextResponse } from "next/server";

import { addBook, listBooksForUser, type AddBookInput } from "@/lib/books-store";
import { getCurrentIdentity } from "@/lib/session";

export const dynamic = "force-dynamic";

/** Add a book for the current user. */
export async function POST(request: Request): Promise<NextResponse> {
    const identity = await getCurrentIdentity();
    if (!identity) {
        return NextResponse.json({ message: "You must be logged in to add a book." }, { status: 401 });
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

    const input: AddBookInput = {
        title,
        author,
        category: typeof body.category === "string" ? body.category : undefined,
        imageUrl: typeof body.imageUrl === "string" ? body.imageUrl : undefined,
        description: typeof body.description === "string" ? body.description : undefined,
        copies:
            typeof body.copies === "number"
                ? body.copies
                : typeof body.copies === "string" && body.copies.trim() !== ""
                  ? Number(body.copies)
                  : undefined,
    };

    try {
        const book = await addBook(input, identity);
        return NextResponse.json(book, { status: 201 });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Could not add the book.";
        return NextResponse.json({ message }, { status: 500 });
    }
}

/** List books added by the current user (name + username + email match). */
export async function GET(): Promise<NextResponse> {
    const identity = await getCurrentIdentity();
    if (!identity) {
        return NextResponse.json({ message: "You must be logged in." }, { status: 401 });
    }

    try {
        const books = await listBooksForUser(identity);
        return NextResponse.json(books);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Could not load your books.";
        return NextResponse.json({ message }, { status: 500 });
    }
}
