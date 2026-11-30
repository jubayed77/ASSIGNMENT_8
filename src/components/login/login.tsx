"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Toaster, toast } from "@/components/ui/toast";

const ERROR_MESSAGE = "Incorrect email or password. Please try again.";

function GoogleIcon({ className }: { className?: string }) {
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
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(ERROR_MESSAGE);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!email.trim() || !password.trim()) {
      setError(ERROR_MESSAGE);
      toast.add({
        type: "error",
        title: "Sign in failed",
        description: ERROR_MESSAGE,
      });
      return;
    }

    setError(null);
    toast.add({
      type: "success",
      title: "Welcome back",
      description: "You have signed in successfully.",
    });
  };

  return (
    <Toaster>
      <main className="flex flex-1 justify-center bg-slate-50 px-4 py-12">
        <div className="mx-auto w-full max-w-[400px]">
          <p className="text-sm font-medium text-blue-600">Member sign in</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-900">
            Welcome back
          </h1>
          <p className="mt-3 mb-6 text-sm text-gray-500">
            Log in to borrow, add and manage your books.
          </p>

          <form onSubmit={handleSubmit} noValidate>
            {error && (
              <div
                role="alert"
                className="mb-4 rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-600"
              >
                {error}
              </div>
            )}

            <div>
              <Label htmlFor="email" className="mb-1.5 text-slate-700">
                Email
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="nusrat@example.com"
                className="h-10 rounded-md border-gray-300 bg-white"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError(null);
                }}
              />
            </div>

            <div className="mt-4">
              <Label htmlFor="password" className="mb-1.5 text-slate-700">
                Password
              </Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                className="h-10 rounded-md border-gray-300 bg-white"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError(null);
                }}
              />
              <div className="mt-2 flex justify-end">
                <Link
                  href="/forgot-password"
                  className="text-sm text-blue-600 hover:underline"
                >
                  Forget Password?
                </Link>
              </div>
            </div>

            <Button
              type="submit"
              className="mt-4 h-auto w-full rounded-md bg-blue-600 px-4 py-2.5 font-medium text-white hover:bg-blue-700"
            >
              Log in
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
            className="h-auto w-full gap-2.5 rounded-md border-gray-300 bg-white px-4 py-2.5 font-medium text-slate-800 hover:bg-slate-50"
            onClick={() =>
              toast.add({
                type: "info",
                title: "Continue with Google",
                description: "Google sign in is not connected yet.",
              })
            }
          >
            <GoogleIcon className="size-4" />
            Continue with Google
          </Button>

          <p className="mt-6 text-center text-sm text-gray-500">
            New to BookNook?{" "}
            <Link href="/register" className="text-blue-600 hover:underline">
              Register
            </Link>
          </p>
        </div>
      </main>
    </Toaster>
  );
};

export default LoginPage;
