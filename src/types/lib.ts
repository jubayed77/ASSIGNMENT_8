
import type { auth } from "@/lib/auth";
import type { authClient } from "@/lib/auth-client";
import type { cn } from "@/lib/utils";
import type { loadHighlighter } from "@/lib/highlighter";

export type Auth = typeof auth;

export type AuthClient = typeof authClient;

export type Cn = typeof cn;

export type LoadHighlighter = typeof loadHighlighter;

export type { Session as AuthSession, User as AuthUser } from "better-auth";

export type HighlightLanguage = string;
