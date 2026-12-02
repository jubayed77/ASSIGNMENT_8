/**
 * Shared MongoDB access for our own data (not the external book API).
 *
 * A single cached `MongoClient` is reused across requests. The client is
 * created lazily so `next build` can run without a live database; a clear
 * error is thrown only when a query actually needs MongoDB.
 *
 * Connection string: `MONGODB_URL` (this app) or `MONGODB_URI`. Database name
 * defaults to "BookLibrary" (same database better-auth uses) and can be
 * overridden with `MONGODB_DB`.
 */

import { MongoClient, type Db } from "mongodb";

/** Database name, matching `src/lib/auth.ts`. */
const DB_NAME = process.env.MONGODB_DB ?? "BookLibrary";

let clientPromise: Promise<MongoClient> | null = null;

function getConnectionString(): string {
    const uri = process.env.MONGODB_URL ?? process.env.MONGODB_URI;
    if (!uri) {
        throw new Error(
            "MongoDB is not configured: set MONGODB_URL (or MONGODB_URI) to connect to the database."
        );
    }
    return uri;
}

/** Reuse one connected client for the lifetime of the server process. */
export function getMongoClient(): Promise<MongoClient> {
    if (!clientPromise) {
        const client = new MongoClient(getConnectionString());
        clientPromise = client.connect().catch((error) => {
            // Reset so a later request can retry a failed initial connection.
            clientPromise = null;
            throw error;
        });
    }
    return clientPromise;
}

/** Connected database handle. */
export async function getDb(): Promise<Db> {
    const client = await getMongoClient();
    return client.db(DB_NAME);
}
