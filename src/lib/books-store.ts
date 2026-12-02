/**
 * Server-side data layer for books added through OUR app.
 *
 * Books live in MongoDB collection `allBook` in the "BookLibrary" database
 * (the same collection the external library API uses). Each book carries a
 * snapshot of who added it; a user's book list = books whose stored identity
 * (name + username + email) matches the current user. See `@/lib/user-identity`.
 *
 * Real stored books use `added_by` (name) + `added_email`, `genre`, `image`;
 * we store those AND `name`/`userName`/`email`/`userEmail`/`username`, and
 * match reading every alias, so existing entries match too. Matching is done
 * in code (not a DB key query) so older books without helper keys still match.
 */

import { ObjectId, type Collection, type WithId, type Document } from "mongodb";

import type { Book } from "@/types";
import { getDb } from "@/lib/db";
import {
    isSameUser,
    normalizeIdentityPart,
    type IdentityLike,
    type UserIdentity,
} from "@/lib/user-identity";

/** Collection holding books (existing external API + books added in-app). */
export const BOOKS_COLLECTION = "allBook";

/** Data accepted when adding a book (identity is taken from the session, not the client). */
export type AddBookInput = {
    title: string;
    author: string;
    category?: string;
    copies?: number;
    imageUrl?: string;
    description?: string;
};

/**
 * Fields a user may edit on their own book. Identity fields are never updated.
 * `copies` is applied only when it is a finite number >= 0; otherwise the
 * stored value is left unchanged.
 */
export type UpdateBookInput = {
    title: string;
    author: string;
    category?: string;
    imageUrl?: string;
    description?: string;
    copies?: number;
};

async function booksCollection(): Promise<Collection<Document>> {
    const db = await getDb();
    return db.collection(BOOKS_COLLECTION);
}

/** Read a string field, first present alias wins. */
function pickString(doc: Document, keys: string[]): string {
    for (const key of keys) {
        const value = doc[key];
        if (typeof value === "string" && value.trim() !== "") return value;
    }
    return "";
}

/** Convert a stored document into the app `Book` shape (string `_id`). */
function serializeBook(doc: WithId<Document>): Book {
    const id = doc._id.toString();
    const name = pickString(doc, ["name", "userName", "added_by"]);
    const email = pickString(doc, ["email", "userEmail", "added_email"]);
    const category = pickString(doc, ["category", "genre"]) || "Others";
    const image = pickString(doc, ["imageUrl", "image"]);

    return {
        _id: id,
        id,
        title: pickString(doc, ["title"]),
        author: pickString(doc, ["author"]),
        category,
        genre: category,
        copies: (doc.copies as number | string | undefined) ?? undefined,
        imageUrl: image,
        image,
        description: pickString(doc, ["description"]),
        name,
        userName: name,
        username: pickString(doc, ["username"]),
        email,
        userEmail: email,
        added_by: name,
        added_email: email,
        addedAt: pickString(doc, ["addedAt", "createdAt"]),
    };
}

/** Add a book, stamping it with the adder's identity. */
export async function addBook(input: AddBookInput, identity: UserIdentity): Promise<Book> {
    const collection = await booksCollection();

    const name = identity.name.trim();
    const email = identity.email.trim();
    const username = identity.username.trim();
    const category = (input.category ?? "Others").trim() || "Others";
    const image = (input.imageUrl ?? "").trim();

    const copies =
        typeof input.copies === "number" && Number.isFinite(input.copies) && input.copies >= 1
            ? Math.floor(input.copies)
            : 1;

    const doc: Document = {
        title: input.title.trim(),
        author: input.author.trim(),
        // schema-compatible with existing `allBook` entries…
        genre: category,
        category,
        image,
        imageUrl: image,
        copies,
        description: (input.description ?? "").trim(),
        added_by: name,
        added_email: email,
        // …plus explicit identity + normalized match keys.
        name,
        userName: name,
        username,
        email,
        userEmail: email,
        nameKey: normalizeIdentityPart(name),
        usernameKey: normalizeIdentityPart(username),
        emailKey: normalizeIdentityPart(email),
        addedAt: new Date().toISOString(),
    };

    const result = await collection.insertOne(doc);
    return serializeBook({ ...doc, _id: result.insertedId });
}

/**
 * Books added by THIS user. Matches name + username + email (all normalized).
 * Returns newest first.
 */
export async function listBooksForUser(identity: UserIdentity): Promise<Book[]> {
    const collection = await booksCollection();
    const docs = await collection.find({}).toArray();

    return docs
        .filter((doc) => isSameUser(doc as IdentityLike, identity))
        .sort((a, b) => {
            const aTime = pickString(a, ["addedAt", "createdAt"]);
            const bTime = pickString(b, ["addedAt", "createdAt"]);
            return bTime.localeCompare(aTime);
        })
        .map(serializeBook);
}

/**
 * Delete one book, but only if it belongs to THIS user (identity match).
 * Returns true when a document was removed.
 */
export async function deleteBookForUser(id: string, identity: UserIdentity): Promise<boolean> {
    if (!ObjectId.isValid(id)) return false;

    const collection = await booksCollection();
    const objectId = new ObjectId(id);

    const doc = await collection.findOne({ _id: objectId });
    if (!doc) return false;
    if (!isSameUser(doc as IdentityLike, identity)) return false;

    const result = await collection.deleteOne({ _id: objectId });
    return result.deletedCount === 1;
}

/**
 * Update one book, but only if it belongs to THIS user (identity match).
 * Editable content fields are replaced (`category` + `genre`,
 * `image` + `imageUrl` kept in sync); identity fields are untouched.
 * Returns the updated book, or `null` when not found / not owned.
 */
export async function updateBookForUser(
    id: string,
    input: UpdateBookInput,
    identity: UserIdentity
): Promise<Book | null> {
    if (!ObjectId.isValid(id)) return null;

    const collection = await booksCollection();
    const objectId = new ObjectId(id);

    const doc = await collection.findOne({ _id: objectId });
    if (!doc) return null;
    if (!isSameUser(doc as IdentityLike, identity)) return null;

    const category = (input.category ?? "Others").trim() || "Others";
    const image = (input.imageUrl ?? "").trim();

    const changes: Document = {
        title: input.title.trim(),
        author: input.author.trim(),
        category,
        genre: category,
        image,
        imageUrl: image,
        description: (input.description ?? "").trim(),
    };

    if (typeof input.copies === "number" && Number.isFinite(input.copies) && input.copies >= 0) {
        changes.copies = Math.floor(input.copies);
    }

    const updated = await collection.findOneAndUpdate(
        { _id: objectId },
        { $set: changes },
        { returnDocument: "after" }
    );
    if (!updated) return null;

    return serializeBook(updated);
}
