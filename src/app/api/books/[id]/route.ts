

import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";

import { deleteBookForUser, updateBookForUser, type UpdateBookInput } from "@/lib/books-store";
import { getCurrentIdentity } from "@/lib/session";
import { BOOKS_CACHE_TAG } from "@/lib/books";

export const dynamic = "force-dynamic";


function revalidateBookViews(): void {
    
    revalidateTag(BOOKS_CACHE_TAG, { expire: 0 });
    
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
        if (!Number.isFinite(parsed) || !Number.isInteger(parsed) || parsed < 0) {
            return NextResponse.json(
                { message: "Copies must be a whole number of 0 or more." },
                { status: 400 }
            );
        }
        copies = parsed;
    }

    const input: UpdateBookInput = { title, author, copies };
    if (typeof body.category === "string") input.category = body.category;
    if (typeof body.imageUrl === "string") input.imageUrl = body.imageUrl;
    if (typeof body.description === "string") input.description = body.description;

    const { id } = await params;

    try {
        const book = await updateBookForUser(id, input, identity);
        if (!book) {
            return NextResponse.json({ message: "Book not found." }, { status: 404 });
        }
        revalidateBookViews();
        return NextResponse.json(book);
    } catch (error) {
        console.error("[api/books] Could not update book:", error);
        return NextResponse.json({ message: "Could not update the book." }, { status: 500 });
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
        console.error("[api/books] Could not delete book:", error);
        return NextResponse.json({ message: "Could not delete the book." }, { status: 500 });
    }
}
