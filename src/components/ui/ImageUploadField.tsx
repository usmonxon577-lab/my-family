"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { ImagePlus, Loader2, Upload } from "lucide-react";
import type { UploadBucket } from "@/lib/storage";

interface ImageUploadFieldProps {
  id: string;
  label: string;
  bucket: UploadBucket;
  value: string;
  onUploaded: (url: string) => void;
  disabled?: boolean;
  hint?: string;
}

export function ImageUploadField({
  id,
  label,
  bucket,
  value,
  onUploaded,
  disabled = false,
  hint,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("bucket", bucket);
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) {
        setError(data.error ?? "Rasm yuklab bo‘lmadi.");
        return;
      }

      onUploaded(data.url);
    } catch {
      setError("Serverga rasm yuklashda xatolik yuz berdi.");
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="block text-xs font-semibold uppercase tracking-wider text-[var(--mf-gold-bright)]/90"
      >
        {label}
      </label>

      <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-[var(--mf-border-strong)] bg-[#031711]/80 p-4">
        {value ? (
          <div className="relative overflow-hidden rounded-xl border border-[var(--mf-border)] bg-black/30">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt={label}
              className="h-48 w-full object-cover"
            />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-4 text-center text-xs text-[var(--mf-fg-muted)]">
            <ImagePlus
              className="h-8 w-8 text-[var(--mf-gold)]"
              aria-hidden="true"
            />
            <span className="mt-2">
              {hint ?? "JPG, PNG, WEBP yoki GIF formatdagi rasmni tanlang"}
            </span>
          </div>
        )}

        <input
          ref={inputRef}
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          disabled={disabled || uploading}
          onChange={(e) => void handleFileChange(e)}
          className="sr-only"
        />

        <button
          type="button"
          disabled={disabled || uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[var(--mf-border-strong)] bg-[var(--mf-surface-muted)] px-4 text-xs font-semibold text-[var(--mf-gold-bright)] transition hover:bg-[#134E3C] disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer"
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Upload className="h-4 w-4" aria-hidden="true" />
          )}
          <span>
            {uploading
              ? "Yuklanmoqda..."
              : value
                ? "Boshqa rasm yuklash"
                : "Rasm yuklash (Storage)"}
          </span>
        </button>

        {error ? (
          <p role="alert" className="text-xs font-medium text-rose-300">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
