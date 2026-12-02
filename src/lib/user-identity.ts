/**
 * User-identity matching for "my books".
 *
 * A book added to our database stores a snapshot of who added it. A book
 * belongs to a user ONLY when every identity part matches. The user's words:
 * "same user" = name + username + email (or gmail) are the same. Matching is
 * case-insensitive and ignores surrounding whitespace.
 *
 * Real stored books use different field names, so we read every known alias:
 *   name:     `name` | `userName` | `added_by`
 *   username: `username`
 *   email:    `email` | `userEmail` | `added_email`
 * (`added_by` is a NAME, never an email; `added_email` is the email.)
 *
 * Pure functions, safe to import on server or client. No secrets, no DB.
 */

/** Canonical identity of a user / book-adder. */
export type UserIdentity = {
    /** Display name. */
    name: string;
    /** Username. */
    username: string;
    /** Email / gmail. */
    email: string;
};

/** Loose input shape we can read identity from (session user OR stored book). */
export type IdentityLike = {
    name?: string | null;
    userName?: string | null;
    username?: string | null;
    email?: string | null;
    userEmail?: string | null;
    /** `allBook` field: display name of who added it. */
    added_by?: string | null;
    /** `allBook` field: email of who added it. */
    added_email?: string | null;
};

/** Normalize one identity part: trim + lowercase. `null`/`undefined` -> "". */
export function normalizeIdentityPart(value?: string | null): string {
    return (value ?? "").trim().toLowerCase();
}

/** Pull a canonical normalized {@link UserIdentity} out of a session user or stored book. */
export function readIdentity(source: IdentityLike | null | undefined): UserIdentity {
    return {
        name: normalizeIdentityPart(source?.name ?? source?.userName ?? source?.added_by),
        username: normalizeIdentityPart(source?.username),
        email: normalizeIdentityPart(source?.email ?? source?.userEmail ?? source?.added_email),
    };
}

/** Stable key `name|username|email`. Useful for React keys / cache keys. */
export function identityKey(identity: IdentityLike | null | undefined): string {
    const { name, username, email } = readIdentity(identity);
    return `${name}|${username}|${email}`;
}

/**
 * Same user? Requires name AND username AND email to match.
 * An empty string on both sides counts as matching (e.g. user has no username),
 * but name and email must still match.
 */
export function isSameUser(a: IdentityLike | null | undefined, b: IdentityLike | null | undefined): boolean {
    const left = readIdentity(a);
    const right = readIdentity(b);
    return (
        left.name === right.name &&
        left.username === right.username &&
        left.email === right.email
    );
}

/** Does this stored book belong to `user`? */
export function bookMatchesUser(book: IdentityLike | null | undefined, user: IdentityLike | null | undefined): boolean {
    return isSameUser(book, user);
}
