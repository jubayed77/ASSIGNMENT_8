"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { Trash2 } from "lucide-react";
import { toast } from "react-hot-toast";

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

import getTokenFormClient from "@/lib/getTokenFormClient";

import type { Book } from "@/types";

const covers = [
  "bg-[#5F958F]",
  "bg-[#B07C6E]",
  "bg-[#A89049]",
  "bg-[#8C93DC]",
];

const fieldClass = "rounded-lg dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100";

const bookId = (book: Book) => String(book._id ?? book.id ?? "");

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

type MyBooksClientProps = {
  initialBooks: Book[];
};

export default function MyBooksClient({ initialBooks }: MyBooksClientProps) {
  const router = useRouter();
  const [books, setBooks] = useState<Book[]>(initialBooks);
  const [pendingDelete, setPendingDelete] = useState<Book | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EditForm>(emptyEditForm);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const openEdit = (book: Book) => {
    const copies = book.copies;
    setEditingId(bookId(book));
    setEditForm({
      title: book.title?.trim() ?? "",
      author: book.author?.trim() ?? "",
      category: book.genre?.trim() || book.category?.trim() || "Others",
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

  const updateField =
    (field: keyof EditForm) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.target.value;
      setEditForm((current) => ({ ...current, [field]: value }));
    };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingId || isSaving) return;

    setSaveError(null);

    const title = editForm.title.trim();
    const author = editForm.author.trim();
    if (!title || !author) {
      setSaveError("Title and author are required.");
      return;
    }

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
      const token = await getTokenFormClient();

      if (!token) {
        toast.error("Not authenticated");
        setSaveError("Not authenticated");
        return;
      }

      const res = await fetch(`/api/books/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${token}`,
        },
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
        current.map((book) => (bookId(book) === id ? { ...book, ...updated } : book))
      );
      setEditingId(null);
      setSaveError(null);
      // Re-fetch server components; the API expired the shared books cache,
      // so /all-books and /all-books/[id] render fresh data next visit.
      router.refresh();
    } catch (error) {
      // Keep the dialog open with the user's edits so they can retry.
      setSaveError(error instanceof Error ? error.message : "Could not save changes.");
    } finally {
      setIsSaving(false);
    }
  };

  /* ------------------------------------------------ delete dialog actions */

  // DELETE /api/books/[id] (our own API; removes THIS user's book).
  const handleDelete = async () => {
    if (!pendingDelete) return;

    const id = bookId(pendingDelete);
    setIsDeleting(true);

    try {
      const token = await getTokenFormClient();

      // If the JWT is missing/undefined, stop the request.
      if (!token) {
        toast.error("Not authenticated");
        return;
      }

      // Delete from OUR database; server only removes books matching this user.
      const res = await fetch(`/api/books/${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);

      setBooks((current) => current.filter((book) => bookId(book) !== id));
      setPendingDelete(null);
      // Re-fetch server components; the API expired the shared books cache,
      // so /all-books and /all-books/[id] render fresh data next visit.
      router.refresh();
    } catch {
      // Keep the dialog open so the user can retry.
    } finally {
      setIsDeleting(false);
    }
  };

  /* ------------------------------------------------------------------ view */

  return (
    <>
      {books.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            No books here yet
          </p>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            Be the first — add a book to your shelf.
          </p>
          <Link
            href="/add-Books"
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
          >
            Add a book
          </Link>
        </div>
      ) : (
        // `min-w` + scrollable wrapper keep the table readable on mobile.
        <Table className="min-w-[720px]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-6 text-slate-500 dark:text-slate-400">Cover</TableHead>
              <TableHead className="text-slate-500 dark:text-slate-400">Title</TableHead>
              <TableHead className="text-slate-500 dark:text-slate-400">Category</TableHead>
              <TableHead className="text-slate-500 dark:text-slate-400">Copies</TableHead>
              <TableHead className="pr-6 text-right text-slate-500 dark:text-slate-400">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {books.map((book, index) => {
              const id = bookId(book);
              const title = book.title?.trim() || "Untitled";
              const category = book.genre?.trim() || book.category?.trim() || "Others";
              const cover = book.imageUrl?.trim() || book.image?.trim() || "";

              return (
                <TableRow key={id || index}>
                  <TableCell className="pl-6 py-4">
                    <div
                      className={`relative h-14 w-11 shrink-0 overflow-hidden rounded-lg ${covers[index % covers.length]}`}
                    >
                      {cover ? <ImageCard src={cover} alt={`Cover of ${title}`} /> : null}
                    </div>
                  </TableCell>
                  <TableCell className="py-4">
                    <p className="text-[15px] font-bold text-slate-900 dark:text-white">{title}</p>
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
                        className="h-11 min-h-11 rounded-lg border-slate-200 px-4 font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={() => setPendingDelete(book)}
                        className="h-11 min-h-11 rounded-lg bg-[#9E2A2B] px-4 font-semibold text-white hover:bg-[#872324] dark:bg-[#9E2A2B] dark:hover:bg-[#872324]"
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

      <Dialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setPendingDelete(null);
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="max-w-[calc(100vw-1rem)] gap-0 rounded-3xl p-5 sm:max-w-lg sm:p-8"
        >
          <div className="flex size-12 items-center justify-center rounded-2xl bg-[#FDECEC]">
            <Trash2 className="size-5 text-[#D92D20]" aria-hidden="true" />
          </div>

          <DialogHeader className="mt-6 gap-0">
            <DialogTitle className="text-[26px] leading-tight font-bold text-slate-900 dark:text-white">
              Delete this book?
            </DialogTitle>
            <DialogDescription className="mt-3 text-[15px] leading-relaxed text-slate-500 dark:text-slate-400">
              &ldquo;{pendingDelete?.title?.trim() || "This book"}&rdquo; will be
              removed from the shelf and the database. This cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-start">
            <Button
              onClick={handleDelete}
              disabled={isDeleting}
              className="h-12 w-full rounded-lg bg-[#C7361F] px-8 text-base font-bold text-white hover:bg-[#AE2E1A] disabled:opacity-60 sm:flex-1"
            >
              {isDeleting ? "Deleting..." : "Yes, delete"}
            </Button>
            <Button
              variant="outline"
              onClick={() => setPendingDelete(null)}
              disabled={isDeleting}
              className="h-12 w-full rounded-lg border-slate-200 px-8 text-base font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 sm:w-auto"
            >
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={editingId !== null}
        onOpenChange={(open) => {
          if (!open) closeEdit();
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="max-h-[90vh] max-w-[calc(100vw-1rem)] gap-0 overflow-y-auto rounded-3xl p-5 sm:max-w-lg sm:p-8"
        >
          <DialogHeader className="gap-0">
            <DialogTitle className="text-[26px] leading-tight font-bold text-slate-900 dark:text-white">
              Edit book
            </DialogTitle>
            <DialogDescription className="mt-3 text-[15px] leading-relaxed text-slate-500 dark:text-slate-400">
              Change anything below, then save. Changes are stored in the database.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="mt-6 flex flex-col gap-4">

            <div className="space-y-2">
              <Label htmlFor="edit-title" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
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
              <Label htmlFor="edit-author" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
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
                <Label htmlFor="edit-category" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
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
                <Label htmlFor="edit-copies" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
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
              <Label htmlFor="edit-imageUrl" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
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
              <Label htmlFor="edit-description" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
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

            <div className="mt-2 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-start">
              <Button
                type="submit"
                disabled={isSaving}
                className="h-12 w-full rounded-lg bg-[#3B4EF5] px-8 text-base font-bold text-white hover:bg-[#2f44f5] disabled:opacity-60 sm:flex-1"
              >
                {isSaving ? "Saving..." : "Save changes"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={closeEdit}
                disabled={isSaving}
                className="h-12 w-full rounded-lg border-slate-200 px-8 text-base font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 sm:w-auto"
              >
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
