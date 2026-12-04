"use client";

import { useState, type FormEvent } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { toast } from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

import { authClient } from "@/lib/auth-client";

import type { GoogleIconProps } from "@/types";

const ERROR_MESSAGE = "Incorrect email or password. Please try again.";
const GOOGLE_ERROR_MESSAGE = "Google sign-in failed. Please try again.";

type AuthErrorShape = {
  message?: unknown;
  code?: unknown;
  status?: unknown;
  statusText?: unknown;
};

/** Better Auth returns `{ data, error }`; extract the REAL message + log it. */
function authErrorMessage(error: unknown, fallback: string): string {
  if (!error) return fallback;
  if (typeof error === "string") return error.trim() || fallback;
  if (typeof error === "object") {
    const e = error as AuthErrorShape;
    if (typeof e.message === "string" && e.message.trim()) return e.message;
    if (typeof e.statusText === "string" && e.statusText.trim()) return e.statusText;
    if (typeof e.code === "string" && e.code.trim()) return `${fallback} (${e.code})`;
  }
  return fallback;
}

function GoogleIcon({ className }: GoogleIconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

const LoginPage = () => {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const handleLoginSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const { data, error: signInError } = await authClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
      });

      // --- Real error is logged, never swallowed -----------------------------
      if (signInError) {
        console.error("[auth] signIn.email failed:", signInError);
        setError(authErrorMessage(signInError, ERROR_MESSAGE));
        return;
      }

      if (!data) {
        console.error("[auth] signIn.email returned no data and no error.");
        setError(ERROR_MESSAGE);
        return;
      }

      toast.success("You have signed in successfully.");
      router.push("/");
      router.refresh();
    } catch (err) {
      console.error("[auth] signIn.email threw:", err);
      setError(authErrorMessage(err, "Something went wrong. Please try again later."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setIsGoogleLoading(true);

    try {
      const { data, error: googleError } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
        errorCallbackURL: "/login",
        newUserCallbackURL: "/",
        // We handle the redirect ourselves; don't let the client auto-redirect.
        disableRedirect: true,
      });

      // --- Real error is logged, never swallowed -----------------------------
      if (googleError) {
        console.error("[auth] signIn.social(google) failed:", googleError);
        setError(authErrorMessage(googleError, GOOGLE_ERROR_MESSAGE));
        return;
      }

      if (data?.url) {
        // Full-page navigation to Google's consent screen.
        window.location.assign(data.url);
        return;
      }

      console.error("[auth] signIn.social(google) returned no URL:", data);
      setError(GOOGLE_ERROR_MESSAGE);
    } catch (err) {
      console.error("[auth] signIn.social(google) threw:", err);
      setError(authErrorMessage(err, GOOGLE_ERROR_MESSAGE));
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <main className="flex flex-1 justify-center bg-slate-50 px-4 py-10 sm:px-6 sm:py-16 dark:bg-slate-950">
      <div className="w-full max-w-[400px]">

        <p className="text-xs font-medium uppercase tracking-wide text-blue-600 sm:text-sm dark:text-blue-400">
          Member sign in
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Welcome back
        </h1>
        <p className="mt-3 mb-6 text-sm text-gray-500 dark:text-slate-400">
          Log in to borrow, add and manage your books.
        </p>

        <form onSubmit={handleLoginSubmit} noValidate>

          {error ? (
            <div
              role="alert"
              className="mb-4 rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-600 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-300"
            >
              {error}
            </div>
          ) : null}

          <div>
            <Label htmlFor="email" className="mb-1.5 text-slate-700 dark:text-slate-200">
              Email
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="nusrat@example.com"
              className="h-11 rounded-md border-gray-300 bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError(null);
              }}
            />
          </div>

          <div className="mt-4">
            <Label htmlFor="password" className="mb-1.5 text-slate-700 dark:text-slate-200">
              Password
            </Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              className="h-11 rounded-md border-gray-300 bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError(null);
              }}
            />
          </div>

          <Button
            type="submit"
            disabled={isSubmitting || isGoogleLoading}
            className="mt-4 h-11 w-full rounded-md bg-blue-600 px-4 font-medium text-white hover:bg-blue-700 dark:bg-blue-600"
          >
            {isSubmitting ? "Logging in..." : "Log in"}
          </Button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <Separator className="flex-1" />
          <span className="text-sm text-gray-400">or</span>
          <Separator className="flex-1" />
        </div>

        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting || isGoogleLoading}
          className="h-11 w-full gap-2.5 rounded-md border-gray-300 bg-white px-4 font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          onClick={handleGoogleSignIn}
        >
          <GoogleIcon className="size-4" />
          {isGoogleLoading ? "Redirecting..." : "Continue with Google"}
        </Button>

        <p className="mt-6 text-center text-sm text-gray-500 dark:text-slate-400">
          New to BookNook?{" "}
          <Link href="/signup" className="text-blue-600 hover:underline dark:text-blue-400">
            SignUp
          </Link>
        </p>
      </div>
    </main>
  );
};

export default LoginPage;
