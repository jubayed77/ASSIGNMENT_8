import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "@/lib/auth";

/**
 * Catch-all Better Auth handler. Covers /api/auth/sign-in/*, /api/auth/sign-up/*,
 * /api/auth/callback/google, /api/auth/session, etc.
 * Do NOT add middleware/proxy rules that redirect this path.
 */
export const { GET, POST } = toNextJsHandler(auth);
