"use client";

import { useState, type FormEvent, type ChangeEvent } from "react";
import Link from "next/link";
import { toast } from "react-hot-toast"; // আপনার প্রজেক্টে toast ইন্সটল করা থাকলে

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import Image from "next/image";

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

function isPasswordValid(password: string) {
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasMinLength = password.length >= 6;

  return hasUppercase && hasLowercase && hasMinLength;
}

const SignInPage = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [password, setPassword] = useState("");
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  
  // ইমেজ আপলোডের স্টেট
  const [isUploading, setIsUploading] = useState(false);

  const passwordInvalid =
    (passwordTouched || submitted) && !isPasswordValid(password);

  // ইমেজ আপলোড হ্যান্ডলার
  const handleImageUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // ফাইল সাইজ চেক (2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image size must be less than 2MB");
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append("image", file);

    try {
      const response = await fetch(
        `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_API_KEY}`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (data.success) {
        setPhotoUrl(data.data.url);
        toast.success("Image uploaded successfully!");
      } else {
        toast.error("Failed to upload image");
      }
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong during upload");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);

    if (!isPasswordValid(password)) {
      return;
    }
    
    // এখানে আপনার BetterAuth বা API এর রেজিস্ট্রেশন লজিক বসবে
    console.log({ name, email, photoUrl, password });
  };

  return (
    <main className="flex min-h-screen justify-center bg-slate-50 px-4 py-12">
      <div className="mx-auto w-full max-w-[450px]">
        <p className="text-sm font-medium text-blue-600">New member</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-900">
          Create your account
        </h1>
        <p className="mt-3 mb-6 text-sm text-gray-500">
          Join BookNook and start sharing books.
        </p>

        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <div>
            <Label htmlFor="name" className="mb-1.5 text-slate-700">
              Name
            </Label>
            <Input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Nusrat Jahan"
              className="h-10 rounded-md border-gray-300 bg-white"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>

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
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          {/* Image upload code */}
          <div>
            <Label htmlFor="photo" className="mb-1.5 text-slate-700">
              Profile Photo
            </Label>
            
            {/* আপলোড হওয়া ইমেজের প্রিভিউ */}
            {photoUrl && (
              <div className="mb-3">
                <Image 
                  src={photoUrl} 
                  alt="Profile Preview" 
                  className="w-16 h-16 rounded-full object-cover border border-gray-300" 
                />
              </div>
            )}

            <Input
              id="photo"
              name="photo"
              type="file"
              accept="image/*"
              disabled={isUploading}
              className="h-10 rounded-md border-gray-300 bg-white file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
              onChange={handleImageUpload}
            />
            {isUploading && <p className="text-sm text-blue-500 mt-1">Uploading image...</p>}
          </div>

          <div>
            <Label htmlFor="password" className="mb-1.5 text-slate-700">
              Password
            </Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              className={
                passwordInvalid
                  ? "h-10 rounded-md border-red-500 bg-white focus-visible:border-red-500 focus-visible:ring-red-500/20"
                  : "h-10 rounded-md border-gray-300 bg-white"
              }
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              onBlur={() => setPasswordTouched(true)}
              aria-invalid={passwordInvalid || undefined}
              aria-describedby={passwordInvalid ? "password-error" : undefined}
              required
            />
            {passwordInvalid && (
              <p id="password-error" className="mt-1 text-xs text-red-500">
                Password needs an uppercase letter, a lowercase letter and at
                least 6 characters.
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={isUploading}
            className="mt-6 h-auto w-full rounded-md bg-[#3B28CC] px-4 py-2.5 font-medium text-white hover:bg-[#3220b8] disabled:opacity-50"
          >
            {isUploading ? "Uploading..." : "Register"}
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
        >
          <GoogleIcon className="size-4" />
          Continue with Google
        </Button>

        <p className="mt-6 text-center text-sm text-gray-500">
          Already a member?{" "}
          <Link href="/login" className="text-blue-600 hover:underline">
            Login
          </Link>
        </p>
      </div>
    </main>
  );
};

export default SignInPage;