import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";

/**
 * Better Auth server configuration.
 *
 * Required environment variables:
 *   - BETTER_AUTH_SECRET    (long random string; `openssl rand -base64 32`)
 *   - BETTER_AUTH_URL       (app ORIGIN only, no trailing slash, no /api/auth,
 *                            e.g. http://localhost:3000 or https://app.vercel.app)
 *   - MONGODB_URL           (or MONGODB_URI; a replica set / Atlas, NOT a
 *                            standalone mongod — Better Auth uses transactions)
 * Optional:
 *   - MONGODB_DB            (defaults to "BookLibrary")
 *   - GOOGLE_CLIENT_ID
 *   - GOOGLE_CLIENT_SECRET
 *   - NEXT_PUBLIC_BETTER_AUTH_URL (client-side mirror of BETTER_AUTH_URL)
 *
 * Google Cloud Console -> Authorized redirect URI must be exactly:
 *   `${BETTER_AUTH_URL}/api/auth/callback/google`
 * for BOTH http://localhost:3000 and https://app.vercel.app.
 */

function required(name: string, value: string | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed) {
    throw new Error(
      `Missing required environment variable: ${name}. ` +
        `Set it in .env.local (localhost) and in your Vercel project settings.`,
    );
  }
  return trimmed;
}

function optionalOrigin(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  // Strip trailing slashes. Better Auth appends its own basePath (/api/auth),
  // so BETTER_AUTH_URL must NOT include a trailing slash or /api/auth.
  return trimmed ? trimmed.replace(/\/+$/, "") : undefined;
}

// ---- Database (MongoDB) ----------------------------------------------------
const mongoUri =
  process.env.MONGODB_URL?.trim() || process.env.MONGODB_URI?.trim();
if (!mongoUri) {
  throw new Error(
    "MongoDB is not configured: set MONGODB_URL (or MONGODB_URI).",
  );
}

const client = new MongoClient(mongoUri);
const db = client.db(process.env.MONGODB_DB?.trim() || "BookLibrary");

// ---- Core auth config ------------------------------------------------------
const baseURL =
  optionalOrigin(process.env.BETTER_AUTH_URL) ||
  optionalOrigin(process.env.NEXT_PUBLIC_BETTER_AUTH_URL);

const secret = required("BETTER_AUTH_SECRET", process.env.BETTER_AUTH_SECRET);

const trustedOrigins = Array.from(
  new Set(
    [
      baseURL,
      optionalOrigin(process.env.NEXT_PUBLIC_BETTER_AUTH_URL),
      process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL.trim().replace(/\/+$/, "")}`
        : undefined,
      "http://localhost:3000",
      "http://localhost:3001",
    ].filter((origin): origin is string => Boolean(origin)),
  ),
);

export const auth = betterAuth({
  // App origin. Better Auth appends basePath ("/api/auth") internally.
  baseURL,
  // Session-cookie + OAuth-state signing secret. MUST be identical everywhere.
  secret,
  basePath: "/api/auth",

  // MongoDB adapter. `client` is passed for transactions (sign-up, social
  // sign-in create a user + account + session atomically).
  database: mongodbAdapter(db, { client }),

  // Email + password
  emailAndPassword: {
    enabled: true,
    // Keep in sync with client-side validation. Better Auth hashes with scrypt.
    minPasswordLength: 6,
    maxPasswordLength: 128,
    // Flip to true + wire sendVerificationEmail before requiring verification.
    requireEmailVerification: false,
  },

  // Custom user field used across this app.
  user: {
    additionalFields: {
      username: { type: "string", required: false, input: true },
    },
  },

  // Google OAuth (Authorization Code + PKCE).
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID?.trim() ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET?.trim() ?? "",
      // Default scopes (openid, email, profile) are added automatically.
      // redirectURI defaults to `${baseURL}/api/auth/callback/google`.
      // It MUST match a Google Cloud Console authorized redirect URI exactly.
    },
  },

  // Reject POSTs whose Origin isn't trusted (CSRF). Same-origin always allowed.
  trustedOrigins,

  // JWT plugin: issues a Bearer token for the separate external API.
  plugins: [jwt()],

  session: {
    cookieCache: {
      enabled: true,
      strategy: "jwt",
      maxAge: 3 * 24 * 60 * 60,
    },
  },
});
