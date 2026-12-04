import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";

import type { auth } from "@/lib/auth";

/**
 * Better Auth client.
 *
 * baseURL: left undefined -> relative "/api/auth" on the SAME origin, which is
 * correct for localhost AND Vercel. If you set NEXT_PUBLIC_BETTER_AUTH_URL it
 * MUST equal your server BETTER_AUTH_URL exactly (origin only, no trailing
 * slash, no /api/auth). NOTE: NEXT_PUBLIC_* is inlined at build time.
 */
const baseURL = process.env.NEXT_PUBLIC_BETTER_AUTH_URL?.trim().replace(
  /\/+$/,
  "",
);

export const authClient = createAuthClient({
  ...(baseURL ? { baseURL } : {}),
  plugins: [
    inferAdditionalFields<typeof auth>(),
    jwtClient(),
  ],
});

export const { signIn, signUp, signOut, useSession } = authClient;
