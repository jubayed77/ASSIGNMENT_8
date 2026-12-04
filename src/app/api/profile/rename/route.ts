import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";

import { renameUserBooks } from "@/lib/books-store";
import { getCurrentIdentity } from "@/lib/session";
import { BOOKS_CACHE_TAG } from "@/lib/books";

export const dynamic = "force-dynamic";


export async function POST(request: Request): Promise<NextResponse> {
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

    const newName = typeof body.name === "string" ? body.name.trim() : "";
    if (!newName) {
        return NextResponse.json({ message: "Name is required." }, { status: 400 });
    }

    try {
        const updated = await renameUserBooks(identity, newName);

        
        revalidateTag(BOOKS_CACHE_TAG, { expire: 0 });
        revalidatePath("/all-books", "layout");
        revalidatePath("/my-books");
        revalidatePath("/profile");

        return NextResponse.json({ ok: true, updated });
    } catch (error) {
        
        console.error("[profile/rename] failed:", error);
        const detail = error instanceof Error ? error.message : "";
        
        const message =
            process.env.NODE_ENV !== "production" && detail
                ? detail
                : "Could not update your books. Try again.";
        return NextResponse.json({ message }, { status: 500 });
    }
}
