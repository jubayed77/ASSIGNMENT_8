

export type UserIdentity = {

    name: string;

    username: string;

    email: string;
};

export type IdentityLike = {
    name?: string | null;
    userName?: string | null;
    username?: string | null;
    email?: string | null;
    userEmail?: string | null;

    added_by?: string | null;

    added_email?: string | null;
};

export function normalizeIdentityPart(value?: string | null): string {
    return (value ?? "").trim().toLowerCase();
}

export function readIdentity(source: IdentityLike | null | undefined): UserIdentity {
    return {
        name: normalizeIdentityPart(source?.name ?? source?.userName ?? source?.added_by),
        username: normalizeIdentityPart(source?.username),
        email: normalizeIdentityPart(source?.email ?? source?.userEmail ?? source?.added_email),
    };
}

export function identityKey(identity: IdentityLike | null | undefined): string {
    const { name, username, email } = readIdentity(identity);
    return `${name}|${username}|${email}`;
}

/**
 * Same user? name + email (gmail) must match. username must match too, but
 * a record without a username still matches (not every book/user has one);
 * only a real conflict on both sides rejects.
 */
export function isSameUser(a: IdentityLike | null | undefined, b: IdentityLike | null | undefined): boolean {
    const left = readIdentity(a);
    const right = readIdentity(b);

    // name + email/gmail must always match.
    if (left.name !== right.name) return false;
    if (left.email !== right.email) return false;

    // username must match too, but a record WITHOUT a username still matches
    // (not every book/user has one); only a real conflict on both sides rejects.
    if (left.username !== "" && right.username !== "" && left.username !== right.username) {
        return false;
    }

    return true;
}

/** Does this stored book belong to `user`? */
export function bookMatchesUser(book: IdentityLike | null | undefined, user: IdentityLike | null | undefined): boolean {
    return isSameUser(book, user);
}
