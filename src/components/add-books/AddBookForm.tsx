"use client";

import { useState, type FormEvent } from "react";

import { useRouter } from "next/navigation";

import { ArrowLeft, Save } from "lucide-react";
import { toast } from "react-hot-toast";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import type { BookCategory } from "@/types";

const categoryLabels: Record<BookCategory, string> = {
  Fiction: "Fiction",
  "Non-fiction": "Non-fiction",
  Science: "Science",
  History: "History",
  Biography: "Biography",
  Children: "Kids",
};

const fieldClass =
  "rounded-lg border-[#E3DDD0] bg-[#FCFBF8] text-[#1A1A1A] placeholder:text-[#8A8478] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500";

export type AddBookUser = {
  name: string;
  email: string;
  image: string;
} | null;

type AddBookFormProps = {
  user: AddBookUser;
};

export default function AddBookForm({ user }: AddBookFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!user) {
      toast.error("Log in to add a book");
      router.push("/login");
      return;
    }

    const formElement = event.currentTarget;
    const formData = new FormData(formElement);

    const payload = {
      ...Object.fromEntries(formData.entries()),
      userEmail: user.email,
      userName: user.name || "",
    };

    setIsSubmitting(true);

    try {

      
      const res = await fetch("/api/books", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });

      const data: unknown = await res.json().catch(() => null);

      if (!res.ok) {
        const messageValue =
          data && typeof data === "object" && "message" in data
            ? (data as { message: unknown }).message
            : null;
        const message =
          messageValue !== undefined && messageValue !== null && messageValue !== ""
            ? String(messageValue)
            : "";
        throw new Error(message || "Could not add the book");
      }

      toast.success(`Book added by ${user.name || "you"}!`);
      formElement.reset();
      router.push("/#new-arrivals");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not add the book"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex-1 bg-[#F9F6F0] px-4 py-12 sm:px-6 md:py-16 dark:bg-slate-950">
      <div className="mx-auto w-full max-w-3xl">

        <h1 className="text-4xl font-bold tracking-tight text-[#1A1A1A] md:text-5xl dark:text-slate-100">
          Add a Book
        </h1>
        <p className="mt-3 text-base text-[#5A554A] dark:text-slate-400">
          Share a book with the BookNook community.
        </p>

        <Card className="mt-10 w-full overflow-hidden rounded-2xl border-[#E8E2D5] bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">

          {user ? (
            <div className="flex items-center gap-3 border-b border-[#F1ECE3] px-6 py-4 md:px-8 dark:border-slate-800">
              <Avatar className="size-10 shrink-0 border border-[#E8E2D5] dark:border-slate-700">
                <AvatarImage src={user.image || ""} alt={user.name || "User"} />
                <AvatarFallback className="bg-[#F1F6F2] font-semibold text-[#114D3B] dark:bg-slate-800 dark:text-slate-200">
                  {user.name?.charAt(0).toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#1A1A1A] dark:text-slate-100">
                  {user.name || "Unnamed user"}
                </p>
                <p className="truncate text-xs text-[#8A8478] dark:text-slate-400">
                  {user.email}
                </p>
              </div>
            </div>
          ) : null}

          <div className="p-6 md:p-8">
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">

              <div className="grid gap-5 sm:grid-cols-2">

                <div className="space-y-2 sm:col-span-2">
                  <Label
                    htmlFor="title"
                    className="text-sm font-semibold text-[#2B2B2B] dark:text-slate-200"
                  >
                    Book Title <span className="text-[#B4552D] dark:text-orange-400">*</span>
                  </Label>
                  <Input
                    id="title"
                    name="title"
                    required
                    placeholder="e.g. The Quiet Orchard"
                    className={`${fieldClass} h-11`}
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="author"
                    className="text-sm font-semibold text-[#2B2B2B] dark:text-slate-200"
                  >
                    Author <span className="text-[#B4552D] dark:text-orange-400">*</span>
                  </Label>
                  <Input
                    id="author"
                    name="author"
                    required
                    placeholder="e.g. Anika Rahman"
                    className={`${fieldClass} h-11`}
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="category"
                    className="text-sm font-semibold text-[#2B2B2B] dark:text-slate-200"
                  >
                    Category <span className="text-[#B4552D] dark:text-orange-400">*</span>
                  </Label>
                  <Select name="category" defaultValue="Fiction">
                    <SelectTrigger id="category" className={`${fieldClass} h-11`}>
                      <SelectValue>
                        {(value) => categoryLabels[value as string] ?? "Fiction"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(categoryLabels).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="copies"
                    className="text-sm font-semibold text-[#2B2B2B] dark:text-slate-200"
                  >
                    Total Copies <span className="text-[#B4552D] dark:text-orange-400">*</span>
                  </Label>
                  <Input
                    id="copies"
                    name="copies"
                    type="number"
                    min="1" step="1"
                    required
                    defaultValue="1"
                    className={`${fieldClass} h-11`}
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="imageUrl"
                    className="text-sm font-semibold text-[#2B2B2B] dark:text-slate-200"
                  >
                    Image URL
                  </Label>
                  <Input
                    id="imageUrl"
                    name="imageUrl"
                    type="url"
                    placeholder="https://example.com/image.jpg"
                    className={`${fieldClass} h-11`}
                  />
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <Label
                    htmlFor="description"
                    className="text-sm font-semibold text-[#2B2B2B] dark:text-slate-200"
                  >
                    Short Description
                  </Label>
                  <Textarea
                    id="description"
                    name="description"
                    placeholder="What is this book about?"
                    className={`${fieldClass} min-h-28 resize-none`}
                  />
                </div>
              </div>

              <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                  className="h-11 w-full rounded-lg border-[#E3DDD0] text-[#5A554A] hover:bg-[#F7F4ED] sm:w-auto dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                >
                  <ArrowLeft className="mr-2 size-4" aria-hidden="true" />
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-11 w-full rounded-lg bg-[#114D3B] px-8 font-semibold text-white hover:bg-[#0C382B] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  <Save className="mr-2 size-4" aria-hidden="true" />
                  {isSubmitting ? "Adding..." : "Add Book"}
                </Button>
              </div>
            </form>
          </div>
        </Card>
      </div>
    </main>
  );
}
