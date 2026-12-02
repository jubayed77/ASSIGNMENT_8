/**
 * Server-side session helper. Resolves the currently logged-in user into a
 * canonical {@link UserIdentity} used for matching books.
 *
 * Identity comes from the better-auth session (never from client-sent fields),
 * so a book's stored identity always equals what the user had when adding it.
 */

import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import type { UserIdentity } from "@/lib/user-identity";

/** Better-auth user plus our optional `username` additional field. */
type SessionUser = {
    name?: string | null;
    email?: string | null;
    username?: string | null;
};

/** Current user identity, or `null` when not logged in. */
export async function getCurrentIdentity(): Promise<UserIdentity | null> {
    const session = await auth.api.getSession({ headers: await headers() });
    const user = session?.user as SessionUser | undefined;
    if (!user) return null;

    return {
        name: (user.name ?? "").trim(),
        username: (user.username ?? "").trim(),
        email: (user.email ?? "").trim(),
    };
}
