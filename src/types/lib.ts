/**
 * Types for every module under `src/lib`.
 */
import type { auth } from "@/lib/auth";
import type { authClient } from "@/lib/auth-client";
import type { cn } from "@/lib/utils";
import type { loadHighlighter } from "@/lib/highlighter";

/** `src/lib/auth.ts` — the better-auth server instance. */
export type Auth = typeof auth;

/** `src/lib/auth-client.ts` — the better-auth React client. */
export type AuthClient = typeof authClient;

/** `src/lib/utils.ts` `cn`. */
export type Cn = typeof cn;

/** `src/lib/highlighter.tsx`. */
export type LoadHighlighter = typeof loadHighlighter;

/** Re-exported session shapes from better-auth. */
export type { Session as AuthSession, User as AuthUser } from "better-auth";

/** `src/lib/highlighter.tsx` language key. */
export type HighlightLanguage = string;
