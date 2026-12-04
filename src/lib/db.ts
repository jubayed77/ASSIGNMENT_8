

import { MongoClient, type Db } from "mongodb";

const DB_NAME = process.env.MONGODB_DB?.trim() || "BookLibrary";

let clientPromise: Promise<MongoClient> | null = null;

function getConnectionString(): string {
    const uri = process.env.MONGODB_URL?.trim() || process.env.MONGODB_URI?.trim();
    if (!uri) {
        throw new Error(
            "MongoDB is not configured: set MONGODB_URL (or MONGODB_URI) to connect to the database."
        );
    }
    return uri;
}

export function getMongoClient(): Promise<MongoClient> {
    if (!clientPromise) {
        const client = new MongoClient(getConnectionString());
        clientPromise = client.connect().catch((error) => {

            clientPromise = null;
            throw error;
        });
    }
    return clientPromise;
}

export async function getDb(): Promise<Db> {
    const client = await getMongoClient();
    return client.db(DB_NAME);
}
