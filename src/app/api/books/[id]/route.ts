/**
 * DELETE /api/books/[id] -> remove one book, but only if it belongs to the
 * currently logged-in user (name + username + email match). See `@/lib/books-store`.
 */

import { NextResponse } from "next/server";

import { deleteBookForUser } from "@/lib/books-store";
import { getCurrentIdentity } from "@/lib/session";

export const dynamic = "force-dynamic";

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
