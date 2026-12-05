"use client";

import { useState, type FormEvent } from "react";
import type { BookInput } from "@/lib/books";
import { uploadBookImage } from "@/lib/books";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

type BookFormProps = {
  initialValues?: BookInput;
  submitLabel: string;
  onCancel?: () => void;
  onSubmit: (values: BookInput) => Promise<void>;
};

const fieldClassName =
  "mt-2 min-h-12 w-full rounded-xl border border-line bg-[#fcfcfa] px-4 font-normal text-foreground outline-none transition placeholder:text-[#9aa39b] focus:border-brand focus:ring-2 focus:ring-brand/15";

export function BookForm({
  initialValues,
  submitLabel,
  onCancel,
  onSubmit,
}: BookFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [imageUrl, setImageUrl] = useState(initialValues?.image ?? "");
  const [imagePreview, setImagePreview] = useState(initialValues?.image ?? "");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const { data: session } = authClient.useSession();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const formData = new FormData(event.currentTarget);
    const availableCopies = Number(formData.get("availableCopies"));
    const totalCopies = Number(formData.get("totalCopies"));
    if (!Number.isSafeInteger(totalCopies) || totalCopies < 0) {
      setError("Total copies must be a whole number.");
      return;
    }
    if (!Number.isSafeInteger(availableCopies) || availableCopies < 0) {
      setError("Available copies must be a whole number.");
      return;
    }
    if (availableCopies > totalCopies) {
      setError("Available copies cannot exceed total copies.");
      return;
    }
    if (!imageUrl) {
      setError("Please upload a book image.");
      return;
    }
    setIsSubmitting(true);
    const values: BookInput = {
      title: String(formData.get("title")).trim(),
      author: String(formData.get("author")).trim(),
      category: String(formData.get("category")).trim(),
      description: String(formData.get("description")).trim(),
      image: imageUrl,
      availableCopies,
      totalCopies,
      isShared: formData.get("isShared") === "on",
    };

    try {
      await onSubmit(values);
      toast.success("Book saved successfully.");
    } catch (submitError) {
      const message =
        submitError instanceof Error
          ? submitError.message
          : "The book could not be saved. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageChange = async (event: FormEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    setError("");
    setUploadProgress(0);
    setIsUploading(true);
    const localPreview = URL.createObjectURL(file);
    setImagePreview(localPreview);
    try {
      const uploadedUrl = await uploadBookImage(file, setUploadProgress);
      setImageUrl(uploadedUrl);
      setImagePreview(uploadedUrl);
    } catch (uploadError) {
      setImagePreview(imageUrl);
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "The image could not be uploaded.",
      );
      toast.error(
        uploadError instanceof Error
          ? uploadError.message
          : "The image could not be uploaded.",
      );
    } finally {
      URL.revokeObjectURL(localPreview);
      input.value = "";
      setIsUploading(false);
    }
  };

  return (
    <form
      className="space-y-5 rounded-3xl border border-line bg-white p-6 shadow-[0_24px_70px_-48px_rgba(32,43,37,0.35)] sm:p-8"
      onSubmit={handleSubmit}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium text-brand-dark">
          Logged-in user
          <input
            className={`${fieldClassName} bg-[#f0f1e9]`}
            readOnly
            value={session?.user.name || "Signed-in reader"}
          />
        </label>
        <label className="block text-sm font-medium text-brand-dark">
          User email
          <input
            className={`${fieldClassName} bg-[#f0f1e9]`}
            readOnly
            value={session?.user.email || ""}
          />
        </label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium text-brand-dark">
          Title
          <input
            autoComplete="off"
            className={fieldClassName}
            maxLength={150}
            name="title"
            placeholder="Book title"
            required
            defaultValue={initialValues?.title ?? ""}
          />
        </label>
        <label className="block text-sm font-medium text-brand-dark">
          Author
          <input
            autoComplete="off"
            className={fieldClassName}
            maxLength={100}
            name="author"
            placeholder="Author name"
            required
            defaultValue={initialValues?.author ?? ""}
          />
        </label>
      </div>
      <label className="block text-sm font-medium text-brand-dark">
        Category
        <select
          className={fieldClassName}
          name="category"
          required
          defaultValue={initialValues?.category ?? ""}
        >
          <option disabled value="">Select a category</option>
          {["Fiction", "Science", "History", "Kids", "Others"].map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
      </label>
      <div className="grid gap-5 rounded-2xl border border-line p-4 sm:grid-cols-[10rem_minmax(0,1fr)]">
        <div>
          {imagePreview ? (
            <img
              alt="Book cover preview"
              className="aspect-[4/5] w-full rounded-xl object-cover"
              src={imagePreview}
            />
          ) : (
            <div className="grid aspect-[4/5] w-full place-items-center rounded-xl bg-[#f0f1e9] text-xs text-muted-foreground">
              Cover preview
            </div>
          )}
        </div>
        <label className="block self-center text-sm font-medium text-brand-dark">
          Book image
          <input
            accept="image/jpeg,image/png,image/webp"
            className="mt-2 block w-full text-sm text-muted-foreground file:mr-4 file:rounded-full file:border-0 file:bg-brand file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white"
            disabled={isUploading || isSubmitting}
            name="image"
            onChange={(event) => void handleImageChange(event)}
            type="file"
          />
          {isUploading && (
            <span className="mt-3 block text-xs text-muted-foreground">
              Uploading image… {uploadProgress}%
            </span>
          )}
        </label>
      </div>
      <label className="block text-sm font-medium text-brand-dark">
        Description <span className="font-normal text-muted-foreground">(optional)</span>
        <textarea
          className={`${fieldClassName} min-h-32 resize-y py-3`}
          maxLength={1200}
          name="description"
          placeholder="What makes this book worth sharing?"
          defaultValue={initialValues?.description ?? ""}
        />
      </label>
      <div className="grid gap-5 rounded-2xl bg-[#f8f7f2] p-4 sm:grid-cols-[minmax(0,1fr)_12rem_12rem] sm:items-center">
        <label className="flex items-start gap-3 text-sm font-medium text-brand-dark">
          <input
            className="mt-1 h-4 w-4 accent-[#315c4a]"
            name="isShared"
            type="checkbox"
            defaultChecked={initialValues?.isShared ?? false}
          />
          <span>
            Share in the borrow catalog
            <span className="mt-1 block font-normal leading-6 text-muted-foreground">
              Your book stays private unless you enable sharing.
            </span>
          </span>
        </label>
        <label className="block text-sm font-medium text-brand-dark">
          Available copies
          <input
            className={fieldClassName}
            max={10000}
            min={0}
            name="availableCopies"
            required
            type="number"
            defaultValue={initialValues?.availableCopies ?? 1}
          />
        </label>
        <label className="block text-sm font-medium text-brand-dark">
          Total copies
          <input
            className={fieldClassName}
            max={10000}
            min={0}
            name="totalCopies"
            required
            type="number"
            defaultValue={initialValues?.totalCopies ?? initialValues?.availableCopies ?? 1}
          />
        </label>
      </div>

      {error && (
        <p className="rounded-xl bg-[#fff0ed] px-4 py-3 text-sm text-[#913f31]" role="alert">
          {error}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        {onCancel && (
          <button
            className="min-h-12 rounded-xl border border-line px-5 py-3 text-sm font-semibold text-brand-dark transition hover:bg-[#f8f7f2] disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSubmitting || isUploading}
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
        )}
        <Button
          className="min-h-12 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-brand-dark"
          disabled={isSubmitting || isUploading}
          size="lg"
          type="submit"
        >
          {isSubmitting ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
