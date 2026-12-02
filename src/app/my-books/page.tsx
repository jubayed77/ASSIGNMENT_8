"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { identityKey } from "@/lib/user-identity";
import type { Book, MyBooksPageProps } from "@/types";
import ImageCard from "@/components/shared/ImageCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// Our own database API: returns only books added by the logged-in user,
// matched by name + username + email. See `@/app/api/books`.
const API_URL = "/api/books";

/** Flat cover colors used when a book has no cover image of its own. */
const covers = [
  "bg-[#5F958F]",
  "bg-[#B07C6E]",
  "bg-[#A89049]",
  "bg-[#8C93DC]",
];

const bookId = (book: Book) => String(book._id ?? book.id ?? "");

/** Editable fields shown in the edit dialog. */
type EditForm = {
  title: string;
  author: string;
  category: string;
  copies: string;
  imageUrl: string;
  description: string;
};

const emptyEditForm: EditForm = {
  title: "",
  author: "",
  category: "",
  copies: "",
  imageUrl: "",
  description: "",
};

const fieldClass =
  "rounded-lg dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100";

export default function MyBooksPage(_props: MyBooksPageProps) {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [books, setBooks] = useState<Book[]>([]);
  // Tracks which identity has been fetched so loading can be derived instead
  // of set synchronously inside the effect.
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [hasError, setHasError] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Book | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Edit dialog state. `editingId` doubles as "dialog open".
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EditForm>(emptyEditForm);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // "Same user" = name + username + email (gmail) all match, case-insensitive.
  // The server matches on this; `key` also drives re-fetch + loading state.
  const email = user?.email?.trim().toLowerCase() ?? "";
  const key = identityKey(user);
  const canLoad = !!email;
  const isLoading = isPending || (canLoad && loadedKey !== key);

  useEffect(() => {
    if (isPending || !email) return;

    let cancelled = false;

    const loadBooks = async () => {
      try {
        // Server filters to THIS user's books (name + username + email match).
        const res = await fetch(API_URL, { cache: "no-store" });
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);

        const data: unknown = await res.json();
        if (cancelled) return;

        const list = Array.isArray(data) ? (data as Book[]) : [];
        setBooks(list);
        setHasError(false);
      } catch {
        if (!cancelled) setHasError(true);
      } finally {
        if (!cancelled) setLoadedKey(key);
      }
    };

    void loadBooks();

    return () => {
      cancelled = true;
    };
  }, [isPending, email, key]);

  const openEdit = (book: Book) => {
    const copies = book.copies;
    setEditingId(bookId(book));
    setEditForm({
      title: book.title?.trim() ?? "",
      author: book.author?.trim() ?? "",
      category:
        book.genre?.trim() || book.category?.trim() || "Others",
      copies:
        copies !== undefined && copies !== null && String(copies).trim() !== ""
          ? String(copies)
          : "",
      imageUrl: book.imageUrl?.trim() || book.image?.trim() || "",
      description: book.description ?? "",
    });
    setSaveError(null);
  };

  const closeEdit = () => {
    if (isSaving) return;
    setEditingId(null);
    setSaveError(null);
  };

  const updateField = (field: keyof EditForm) =>
    (
      event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
      const value = event.target.value;
      setEditForm((current) => ({ ...current, [field]: value }));
    };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingId || isSaving) return;

    setSaveError(null);

    const title = editForm.title.trim();
    const author = editForm.author.trim();
    if (!title || !author) {
      setSaveError("Title and author are required.");
      return;
    }

    // Copies is optional; empty keeps the current value. Otherwise it must
    // be a number of 0 or more.
    const payload: Record<string, unknown> = {
      title,
      author,
      category: editForm.category.trim() || "Others",
      imageUrl: editForm.imageUrl.trim(),
      description: editForm.description.trim(),
    };
    const copiesRaw = editForm.copies.trim();
    if (copiesRaw !== "") {
      const copies = Number(copiesRaw);
      if (!Number.isFinite(copies) || copies < 0) {
        setSaveError("Copies must be a number of 0 or more.");
        return;
      }
      payload.copies = copies;
    }

    const id = editingId;
    setIsSaving(true);

    try {
      // Save edited data to OUR database; server only updates THIS user's books.
      const res = await fetch(`/api/books/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data: unknown = await res.json().catch(() => null);
      if (!res.ok) {
        const message =
          data && typeof data === "object" && "message" in data
            ? String((data as { message: unknown }).message)
            : "";
        throw new Error(message || `Request failed: ${res.status}`);
      }

      const updated = (data ?? {}) as Book;
      setBooks((current) =>
        current.map((book) =>
          bookId(book) === id ? { ...book, ...updated } : book
        )
      );
      setEditingId(null);
      setSaveError(null);
    } catch (error) {
      // Keep the dialog open with the user's edits so they can retry.
      setSaveError(
        error instanceof Error ? error.message : "Could not save changes."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;

    const id = bookId(pendingDelete);
    setIsDeleting(true);

    try {
      // Delete from OUR database; server only removes books matching this user.
      const res = await fetch(`/api/books/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);

      setBooks((current) => current.filter((book) => bookId(book) !== id));
      setPendingDelete(null);
    } catch {
      // Keep the dialog open so the user can retry.
    } finally {
      setIsDeleting(false);
    }
  };

  const showLoginPrompt = !isPending && !user;

  return (
    <main className="flex-1 bg-white px-4 py-12 md:py-16 dark:bg-slate-950">
      <div className="mx-auto w-full max-w-6xl">
        {/* Page header */}
        <p className="text-sm font-medium text-[#3B4EF5]">Your shelf</p>
        <h1 className="mt-1.5 text-4xl font-bold tracking-tight text-slate-900 md:text-5xl dark:text-white">
          My Books
        </h1>
        <p className="mt-2 text-base text-slate-500 dark:text-slate-400">
          Books you added. Edit or remove them any time.
        </p>

        {/* Shelf table */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          {showLoginPrompt ? (
            <div className="px-6 py-14 text-center">
              <p className="text-base font-semibold text-slate-900 dark:text-white">
                Log in to see your shelf
              </p>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                Your books live on your account, so we need to know who you are.
              </p>
              <Link
                href="/login"
                className="mt-5 inline-flex rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
              >
                Log in
              </Link>
            </div>
          ) : isLoading ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {[0, 1, 2, 3].map((row) => (
                <div key={row} className="flex items-center gap-4 px-6 py-5">
                  <div className="h-14 w-11 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-48 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                    <div className="h-3 w-28 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                  </div>
                  <div className="h-6 w-20 animate-pulse rounded-full bg-slate-100 dark:bg-slate-800" />
                  <div className="h-4 w-8 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                  <div className="h-9 w-32 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
                </div>
              ))}
            </div>
          ) : hasError ? (
            <div className="px-6 py-14 text-center">
              <p className="text-base font-semibold text-slate-900 dark:text-white">
                Could not load your shelf
              </p>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                We could not read your books from the database. Please reload
                this page.
              </p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-5 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
              >
                Try again
              </button>
            </div>
          ) : books.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <p className="text-base font-semibold text-slate-900 dark:text-white">
                No books here yet
              </p>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                Be the first — add a book to your shelf.
              </p>
              <Link
                href="/add-Books"
                className="mt-5 inline-flex rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
              >
                Add a book
              </Link>
            </div>
          ) : (
            <Table className="min-w-[720px]">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-6 text-slate-500 dark:text-slate-400">
                    Cover
                  </TableHead>
                  <TableHead className="text-slate-500 dark:text-slate-400">
                    Title
                  </TableHead>
                  <TableHead className="text-slate-500 dark:text-slate-400">
                    Category
                  </TableHead>
                  <TableHead className="text-slate-500 dark:text-slate-400">
                    Copies
                  </TableHead>
                  <TableHead className="pr-6 text-right text-slate-500 dark:text-slate-400">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {books.map((book, index) => {
                  const id = bookId(book);
                  const title = book.title?.trim() || "Untitled";
                  const category =
                    book.genre?.trim() || book.category?.trim() || "Others";
                  const cover =
                    book.imageUrl?.trim() || book.image?.trim() || "";

                  return (
                    <TableRow key={id || index}>
                      <TableCell className="pl-6 py-4">
                        <div
                          className={`relative h-14 w-11 overflow-hidden rounded-lg ${
                            covers[index % covers.length]
                          }`}
                        >
                          {cover ? (
                            <ImageCard
                              src={cover}
                              alt={`Cover of ${title}`}
                            />
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <p className="text-[15px] font-bold text-slate-900 dark:text-white">
                          {title}
                        </p>
                        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                          {book.author?.trim() || "Unknown author"}
                        </p>
                      </TableCell>
                      <TableCell className="py-4">
                        <Badge
                          variant="secondary"
                          className="bg-[#EEF1FE] px-3 py-1 text-xs font-medium text-[#3B4EF5] dark:bg-[#2f44f5]/15 dark:text-[#a9b4ff]"
                        >
                          {category}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-4 text-sm font-medium text-slate-700 dark:text-slate-300">
                        {book.copies ?? "—"}
                      </TableCell>
                      <TableCell className="py-4 pr-6">
                        <div className="flex items-center justify-end gap-3">
                          <Button
                            variant="outline"
                            onClick={() => openEdit(book)}
                            className="h-9 rounded-lg border-slate-200 px-4 font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                          >
                            Edit
                          </Button>
                          <Button
                            variant="destructive"
                            onClick={() => setPendingDelete(book)}
                            className="h-9 rounded-lg bg-[#9E2A2B] px-4 font-semibold text-white hover:bg-[#872324] dark:bg-[#9E2A2B] dark:hover:bg-[#872324]"
                          >
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </div>
      </div>

      {/* Delete confirmation */}
      <Dialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setPendingDelete(null);
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="gap-0 rounded-3xl p-8 sm:max-w-lg"
        >
          <div className="flex size-12 items-center justify-center rounded-2xl bg-[#FDECEC]">
            <Trash2 className="size-5 text-[#D92D20]" aria-hidden="true" />
          </div>

          <DialogHeader className="mt-6 gap-0">
            <DialogTitle className="text-[26px] leading-tight font-bold text-slate-900 dark:text-white">
              Delete this book?
            </DialogTitle>
            <DialogDescription className="mt-3 text-[15px] leading-relaxed text-slate-500 dark:text-slate-400">
              &ldquo;{pendingDelete?.title?.trim() || "This book"}&rdquo; will
              be removed from the shelf and the database. This cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-8 flex flex-row items-center justify-start gap-3">
            <Button
              onClick={handleDelete}
              disabled={isDeleting}
              className="h-12 flex-1 rounded-lg bg-[#C7361F] px-8 text-base font-bold text-white hover:bg-[#AE2E1A] disabled:opacity-60"
            >
              {isDeleting ? "Deleting..." : "Yes, delete"}
            </Button>
            <Button
              variant="outline"
              onClick={() => setPendingDelete(null)}
              disabled={isDeleting}
              className="h-12 rounded-lg border-slate-200 px-8 text-base font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit book */}
      <Dialog
        open={editingId !== null}
        onOpenChange={(open) => {
          if (!open) closeEdit();
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="max-h-[90vh] gap-0 overflow-y-auto rounded-3xl p-8 sm:max-w-lg"
        >
          <DialogHeader className="gap-0">
            <DialogTitle className="text-[26px] leading-tight font-bold text-slate-900 dark:text-white">
              Edit book
            </DialogTitle>
            <DialogDescription className="mt-3 text-[15px] leading-relaxed text-slate-500 dark:text-slate-400">
              Change anything below, then save. Changes are stored in the
              database.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="mt-6 flex flex-col gap-4">
            <div className="space-y-2">
              <Label
                htmlFor="edit-title"
                className="text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Book Title <span className="text-[#B4552D]">*</span>
              </Label>
              <Input
                id="edit-title"
                name="title"
                required
                value={editForm.title}
                onChange={updateField("title")}
                placeholder="e.g. The Quiet Orchard"
                className={`${fieldClass} h-11`}
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="edit-author"
                className="text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Author <span className="text-[#B4552D]">*</span>
              </Label>
              <Input
                id="edit-author"
                name="author"
                required
                value={editForm.author}
                onChange={updateField("author")}
                placeholder="e.g. Anika Rahman"
                className={`${fieldClass} h-11`}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label
                  htmlFor="edit-category"
                  className="text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  Category
                </Label>
                <Input
                  id="edit-category"
                  name="category"
                  value={editForm.category}
                  onChange={updateField("category")}
                  placeholder="e.g. Fiction"
                  className={`${fieldClass} h-11`}
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="edit-copies"
                  className="text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  Total Copies
                </Label>
                <Input
                  id="edit-copies"
                  name="copies"
                  type="number"
                  min="0"
                  step="1"
                  value={editForm.copies}
                  onChange={updateField("copies")}
                  placeholder="Leave empty to keep"
                  className={`${fieldClass} h-11`}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="edit-imageUrl"
                className="text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Image URL
              </Label>
              <Input
                id="edit-imageUrl"
                name="imageUrl"
                type="url"
                value={editForm.imageUrl}
                onChange={updateField("imageUrl")}
                placeholder="https://example.com/image.jpg"
                className={`${fieldClass} h-11`}
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="edit-description"
                className="text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Short Description
              </Label>
              <Textarea
                id="edit-description"
                name="description"
                value={editForm.description}
                onChange={updateField("description")}
                placeholder="What is this book about?"
                className={`${fieldClass} min-h-24 resize-none`}
              />
            </div>

            {saveError ? (
              <p
                role="alert"
                className="rounded-lg bg-[#FDECEC] px-3 py-2 text-sm font-medium text-[#D92D20] dark:bg-[#D92D20]/15 dark:text-[#F97066]"
              >
                {saveError}
              </p>
            ) : null}

            <div className="mt-2 flex flex-row items-center justify-start gap-3">
              <Button
                type="submit"
                disabled={isSaving}
                className="h-12 flex-1 rounded-lg bg-[#3B4EF5] px-8 text-base font-bold text-white hover:bg-[#2f44f5] disabled:opacity-60"
              >
                {isSaving ? "Saving..." : "Save changes"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={closeEdit}
                disabled={isSaving}
                className="h-12 rounded-lg border-slate-200 px-8 text-base font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}
