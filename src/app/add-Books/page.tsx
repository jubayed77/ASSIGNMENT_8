"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { BookPlus, ImagePlus, Trash2, Upload } from "lucide-react";
import { toast } from "react-hot-toast";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const categories = [
  "Fiction",
  "Non-fiction",
  "Science",
  "History",
  "Biography",
  "Children",
] as const;

type FormState = {
  title: string;
  author: string;
  category: (typeof categories)[number];
  totalCopies: string;
  description: string;
};

type FieldErrors = Partial<Record<"title" | "author" | "totalCopies", string>>;

const initialForm: FormState = {
  title: "",
  author: "",
  category: "Fiction",
  totalCopies: "1",
  description: "",
};

const fieldClass =
  "h-11 w-full rounded-lg border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 sm:h-10 dark:border-slate-700 dark:bg-slate-950 dark:text-white";
const invalidClass = "border-red-500 focus-visible:ring-red-500/30";

export default function AddBookPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string | null>(null);

  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [coverImageName, setCoverImageName] = useState<string | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);

  const hasChanges =
    form.title !== initialForm.title ||
    form.author !== initialForm.author ||
    form.category !== initialForm.category ||
    form.totalCopies !== initialForm.totalCopies ||
    form.description !== initialForm.description ||
    !!coverPreview;

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (key in errors) {
      setErrors((prev) => ({ ...prev, [key as keyof FieldErrors]: undefined }));
    }
  };

  const clearCoverImage = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setCoverImageName(null);
    setCoverPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const resetForm = () => {
    setForm(initialForm);
    setErrors({});
    clearCoverImage();
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      clearCoverImage();
      return;
    }

    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Cover image must be under 5 MB");
      event.target.value = "";
      return;
    }

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }

    const url = URL.createObjectURL(file);
    previewUrlRef.current = url;
    setCoverImageName(file.name);
    setCoverPreview(url);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const title = form.title.trim();
    const author = form.author.trim();
    const totalCopies = Number(form.totalCopies);

    const nextErrors: FieldErrors = {};
    if (!title) nextErrors.title = "Please enter the book title.";
    if (!author) nextErrors.author = "Please enter the author's name.";
    if (!Number.isInteger(totalCopies) || totalCopies < 1) {
      nextErrors.totalCopies = "Enter 1 or more copies.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    // Backend/book API integration can be added here.
    toast.success("Book details saved — ready to share!");
    resetForm();
  };

  return (
    <main className="flex-1 bg-slate-50 px-3 py-6 sm:px-6 sm:py-12 lg:px-8 dark:bg-slate-950">
      <div className="mx-auto w-full max-w-3xl">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Add a Book
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base dark:text-slate-400">
            Add the essentials — you can leave the cover and description for later.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 px-4 py-4 sm:px-8 sm:py-5 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20">
                <BookPlus className="size-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">Book details</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Fields marked * are required.</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate className="px-4 py-5 sm:px-8 sm:py-8">
            <div className="space-y-5 sm:space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                <div className="min-w-0">
                  <Label htmlFor="title" className="mb-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                    Book Title <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="title"
                    name="title"
                    type="text"
                    value={form.title}
                    onChange={(e) => updateField("title", e.target.value)}
                    placeholder="e.g. The Quiet Orchard"
                    autoComplete="off"
                    className={cn(fieldClass, errors.title && invalidClass)}
                    aria-invalid={!!errors.title}
                    aria-describedby={errors.title ? "title-error" : undefined}
                    required
                  />
                  {errors.title && (
                    <p id="title-error" className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                      {errors.title}
                    </p>
                  )}
                </div>

                <div className="min-w-0">
                  <Label htmlFor="author" className="mb-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                    Author Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="author"
                    name="author"
                    type="text"
                    value={form.author}
                    onChange={(e) => updateField("author", e.target.value)}
                    placeholder="e.g. Anika Rahman"
                    autoComplete="off"
                    className={cn(fieldClass, errors.author && invalidClass)}
                    aria-invalid={!!errors.author}
                    aria-describedby={errors.author ? "author-error" : undefined}
                    required
                  />
                  {errors.author && (
                    <p id="author-error" className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                      {errors.author}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                <div className="min-w-0">
                  <Label
                    htmlFor="category-trigger"
                    className="mb-1.5 text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    Category <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    name="category"
                    value={form.category}
                    onValueChange={(value) => {
                      if (value) updateField("category", value as FormState["category"]);
                    }}
                  >
                    <SelectTrigger
                      id="category-trigger"
                      aria-label="Category"
                      className="h-11 w-full rounded-lg border-slate-300 bg-white px-3 text-left text-slate-900 sm:h-10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    >
                      <SelectValue placeholder="Choose a category" />
                    </SelectTrigger>
                    <SelectContent
                      sideOffset={6}
                      align="start"
                      className="max-h-72 rounded-xl border border-slate-200 bg-white p-1 text-slate-900 shadow-xl ring-1 ring-slate-200/70 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:ring-white/10"
                    >
                      {categories.map((category) => (
                        <SelectItem
                          key={category}
                          value={category}
                          className="min-h-10 cursor-pointer rounded-lg px-3 py-2 text-sm font-medium text-slate-700 focus:bg-slate-100 focus:text-slate-900 data-[highlighted]:bg-slate-100 dark:text-slate-200 dark:focus:bg-slate-800 dark:focus:text-white dark:data-[highlighted]:bg-slate-800"
                        >
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="min-w-0">
                  <Label
                    htmlFor="totalCopies"
                    className="mb-1.5 text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    Total Copies <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="totalCopies"
                    name="totalCopies"
                    type="number"
                    min={1}
                    inputMode="numeric"
                    value={form.totalCopies}
                    onChange={(e) => updateField("totalCopies", e.target.value)}
                    className={cn(fieldClass, errors.totalCopies && invalidClass)}
                    aria-invalid={!!errors.totalCopies}
                    aria-describedby={errors.totalCopies ? "copies-error" : undefined}
                    required
                  />
                  {errors.totalCopies ? (
                    <p id="copies-error" className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                      {errors.totalCopies}
                    </p>
                  ) : (
                    <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                      How many copies can be borrowed.
                    </p>
                  )}
                </div>
              </div>

              <div className="min-w-0">
                <Label htmlFor="bookImage" className="mb-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                  Book Cover <span className="ml-1 text-xs font-normal text-slate-400">Optional</span>
                </Label>
                <input
                  ref={fileInputRef}
                  id="bookImage"
                  name="bookImage"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageChange}
                />

                {!coverPreview ? (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="group flex min-h-32 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-3 py-6 text-center transition hover:border-blue-400 hover:bg-blue-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:min-h-36 sm:px-4 dark:border-slate-700 dark:bg-slate-950 dark:hover:border-blue-500 dark:hover:bg-blue-950/20"
                  >
                    <span className="flex size-11 items-center justify-center rounded-full bg-white text-blue-600 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:text-blue-400 dark:ring-slate-700">
                      <Upload className="size-5" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                      Click to upload cover image
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">PNG, JPG or WEBP · up to 5 MB</span>
                  </button>
                ) : (
                  <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center dark:border-slate-700 dark:bg-slate-950">
                    <div className="relative h-40 w-full overflow-hidden rounded-lg border border-slate-200 bg-white sm:h-28 sm:w-20 sm:shrink-0 dark:border-slate-700 dark:bg-slate-900">
                      {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
                      <img src={coverPreview} alt="Selected book cover preview" className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-2 text-sm font-medium text-slate-900 dark:text-white">
                        <ImagePlus className="size-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                        <span className="truncate">{coverImageName}</span>
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          className="flex-1 border-slate-300 sm:flex-none dark:border-slate-700"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          Replace
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          className="flex-1 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 sm:flex-none dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/30"
                          onClick={clearCoverImage}
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                          Remove
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="min-w-0">
                <Label
                  htmlFor="description"
                  className="mb-1.5 text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Short Description <span className="ml-1 text-xs font-normal text-slate-400">Optional</span>
                </Label>
                <Textarea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  placeholder="What is this book about?"
                  rows={4}
                  className="min-h-24 resize-y rounded-lg border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 sm:min-h-28 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>

            <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:justify-end dark:border-slate-800">
              <Button
                type="button"
                variant="outline"
                className="h-11 w-full border-slate-300 sm:h-10 sm:w-auto dark:border-slate-700"
                onClick={resetForm}
                disabled={!hasChanges}
              >
                Reset form
              </Button>
              <Button
                type="submit"
                className="h-11 w-full bg-blue-600 px-6 text-white hover:bg-blue-700 sm:h-10 sm:w-auto"
              >
                Add Book
              </Button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
