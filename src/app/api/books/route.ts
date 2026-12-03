

import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";

import { addBook, listBooksForUser, type AddBookInput } from "@/lib/books-store";
import { getCurrentIdentity } from "@/lib/session";
import { BOOKS_CACHE_TAG } from "@/lib/books";

export const dynamic = "force-dynamic";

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

        // A new book can affect public shelves/new arrivals; expire immediately
        // for the next request instead of waiting for `BOOKS_REVALIDATE_SECONDS`.
        revalidateTag(BOOKS_CACHE_TAG, { expire: 0 });

        return NextResponse.json(book, { status: 201 });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Could not add the book.";
        return NextResponse.json({ message }, { status: 500 });
    }
}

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
