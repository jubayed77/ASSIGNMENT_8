

import { ObjectId, type Collection, type WithId, type Document } from "mongodb";

import type { Book } from "@/types";
import { getDb } from "@/lib/db";
import {
    isSameUser,
    normalizeIdentityPart,
    type IdentityLike,
    type UserIdentity,
} from "@/lib/user-identity";

export const BOOKS_COLLECTION = "allBook";

export type AddBookInput = {
    title: string;
    author: string;
    category?: string;
    copies?: number;
    imageUrl?: string;
    description?: string;
};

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

function pickString(doc: Document, keys: string[]): string {
    for (const key of keys) {
        const value = doc[key];
        if (typeof value === "string" && value.trim() !== "") return value;
    }
    return "";
}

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
        copiesLeft: (doc.copiesLeft as number | string | undefined) ?? (doc.leftCopies as number | string | undefined) ?? undefined,
        borrowed: (doc.borrowed as number | string | undefined) ?? undefined,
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

export async function addBook(input: AddBookInput, identity: UserIdentity): Promise<Book> {
    const collection = await booksCollection();

    const name = identity.name.trim();
    const email = identity.email.trim().toLowerCase();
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

        genre: category,
        category,
        image,
        imageUrl: image,
        copies,
        copiesLeft: copies,
        borrowed: 0,
        description: (input.description ?? "").trim(),
        added_by: name,
        added_email: email,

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


function toCount(value: unknown): number {
    const parsed =
        typeof value === "number"
            ? value
            : typeof value === "string" && value.trim() !== ""
              ? Number(value)
              : NaN;
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
}


export async function renameUserBooks(identity: UserIdentity, newName: string): Promise<number> {
    const collection = await booksCollection();
    const name = newName.trim();
    if (!name) return 0;

    const docs = await collection.find({}).toArray();
    const owned = docs.filter((doc) => isSameUser(doc as IdentityLike, identity));
    if (owned.length === 0) return 0;

    const nameKey = normalizeIdentityPart(name);
    await Promise.all(
        owned.map((doc) =>
            collection.updateOne(
                { _id: doc._id },
                {
                    $set: {
                        name,
                        userName: name,
                        added_by: name,
                        nameKey,
                    },
                }
            )
        )
    );

    return owned.length;
}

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

    const changes: Document = {
        title: input.title.trim(),
        author: input.author.trim(),
    };

    
    
    if (input.category !== undefined) {
        const category = input.category.trim() || "Others";
        changes.category = category;
        changes.genre = category;
    }
    if (input.imageUrl !== undefined) {
        const image = input.imageUrl.trim();
        changes.image = image;
        changes.imageUrl = image;
    }
    if (input.description !== undefined) {
        changes.description = input.description.trim();
    }

    if (typeof input.copies === "number" && Number.isFinite(input.copies) && Number.isInteger(input.copies) && input.copies >= 0) {
        const newCopies = input.copies;
        
        const borrowedOut = toCount(doc.borrowed);
        const left = Math.max(newCopies - borrowedOut, 0);
        changes.copies = newCopies;
        
        
        
        changes.copiesLeft = left;
        changes.leftCopies = left;
    }

    const updated = await collection.findOneAndUpdate(
        { _id: objectId },
        { $set: changes },
        { returnDocument: "after" }
    );
    if (!updated) return null;

    return serializeBook(updated);
}
