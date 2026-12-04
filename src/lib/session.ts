

import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import type { UserIdentity } from "@/lib/user-identity";

type SessionUser = {
    name?: string | null;
    email?: string | null;
    image?: string | null;
    username?: string | null;
};

export type CurrentUser = {
    name: string;
    email: string;
    image: string;
    username: string;
};

export async function getCurrentUser(): Promise<CurrentUser | null> {
    const session = await auth.api.getSession({ headers: await headers() });
    const user = session?.user as SessionUser | undefined;
    if (!user) return null;

    return {
        name: user.name ?? "",
        email: user.email ?? "",
        image: user.image ?? "",
        username: user.username ?? "",
    };
}

export async function getCurrentIdentity(): Promise<UserIdentity | null> {
    const user = await getCurrentUser();
    if (!user) return null;

    return {
        name: user.name.trim(),
        username: user.username.trim(),
        email: user.email.trim().toLowerCase(),
    };
}
