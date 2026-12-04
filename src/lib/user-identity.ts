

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
    
    return typeof value === "string" ? value.trim().toLowerCase() : "";
}


function firstNonEmpty(...values: Array<string | null | undefined>): string {
    const first = values.find((value): value is string => typeof value === "string" && value.trim() !== "");
    return first ? normalizeIdentityPart(first) : "";
}

export function readIdentity(source: IdentityLike | null | undefined): UserIdentity {
    return {
        name: firstNonEmpty(source?.name, source?.userName, source?.added_by),
        username: firstNonEmpty(source?.username),
        
        
        email: firstNonEmpty(source?.email, source?.userEmail, source?.added_email),
    };
}

export function identityKey(identity: IdentityLike | null | undefined): string {
    const { name, username, email } = readIdentity(identity);
    return `${name}|${username}|${email}`;
}

/**
 * Same user? EMAIL match is the rule. A book belongs to whoever has the same
 * (normalized) email — name snapshot and username are NOT required to match,
 * so a user's data still shows after they change name or username.
 * Email aliases are honored (`email` / `userEmail` / `added_email`).
 * An empty email on either side can't prove ownership → no match.
 */
export function isSameUser(a: IdentityLike | null | undefined, b: IdentityLike | null | undefined): boolean {
    const left = readIdentity(a);
    const right = readIdentity(b);

    if (left.email === "" || right.email === "") return false;
    return left.email === right.email;
}

/** Does this stored book belong to `user`? */
export function bookMatchesUser(book: IdentityLike | null | undefined, user: IdentityLike | null | undefined): boolean {
    return isSameUser(book, user);
}
