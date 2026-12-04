
import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";


const mongoUri = process.env.MONGODB_URL?.trim() || process.env.MONGODB_URI?.trim();
if (!mongoUri) {
  throw new Error("MongoDB is not configured: set MONGODB_URL (or MONGODB_URI).");
}
const client = new MongoClient(mongoUri);
const db = client.db(process.env.MONGODB_DB?.trim() || "BookLibrary");




const baseURL =
  process.env.BETTER_AUTH_URL?.trim().replace(/\/+$/, "") || undefined;

export const auth = betterAuth({
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET || undefined,
  database: mongodbAdapter(db, { client }),
  emailAndPassword: { enabled: true, minPasswordLength: 6 },
  user: {
    additionalFields: {
      username: { type: "string", required: false, input: true },
    },
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  plugins: [jwt()],
  session: {
    cookieCache: {
      enabled: true,
      strategy: "jwt",
      maxAge: 3 * 24 * 60 * 60,
    },
  },
});
