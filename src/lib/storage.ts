import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { get, put } from "@vercel/blob";

export const UPLOAD_BUCKETS = [
  "avatars",
  "wishlist",
  "santa",
  "greetings",
  "memories",
] as const;

export type UploadBucket = (typeof UPLOAD_BUCKETS)[number];

const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

// Vercel funksiyasi 4.5 MB dan katta so‘rovni qabul qilmaydi
const MAX_UPLOAD_MB = process.env.VERCEL ? 4 : 6;
const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;

const useBlob = () => Boolean(process.env.VERCEL || process.env.BLOB_READ_WRITE_TOKEN);

export function getStorageRootDir(): string {
  return path.join(process.cwd(), "storage", "uploads");
}

export function isValidUploadBucket(value: string): value is UploadBucket {
  return (UPLOAD_BUCKETS as readonly string[]).includes(value);
}

export async function saveUploadedImage(input: {
  bucket: UploadBucket;
  file: File;
}): Promise<{
  url: string;
  bucket: UploadBucket;
  filename: string;
  size: number;
  mimeType: string;
}> {
  if (!isValidUploadBucket(input.bucket)) {
    throw new Error("Noto‘g‘ri storage bo‘limi tanlandi.");
  }

  const mimeType = input.file.type.toLowerCase();
  const ext = ALLOWED_MIME_TO_EXT[mimeType];
  if (!ext) {
    throw new Error(
      "Faqat JPG, PNG, WEBP yoki GIF formatdagi rasm yuklash mumkin."
    );
  }

  if (input.file.size <= 0) {
    throw new Error("Bo‘sh fayl yuklab bo‘lmaydi.");
  }

  if (input.file.size > MAX_UPLOAD_BYTES) {
    throw new Error(`Rasm hajmi ${MAX_UPLOAD_MB} MB dan oshmasligi kerak.`);
  }

  const buffer = Buffer.from(await input.file.arrayBuffer());
  const filename = `${Date.now()}-${randomUUID().slice(0, 12)}${ext}`;
  if (useBlob()) {
    await put(`uploads/${input.bucket}/${filename}`, buffer, {
      access: "private",
      contentType: mimeType,
    });
  } else {
    const bucketDir = path.join(getStorageRootDir(), input.bucket);
    await fs.mkdir(bucketDir, { recursive: true });
    await fs.writeFile(path.join(bucketDir, filename), buffer);
  }

  return {
    url: `/api/files/${input.bucket}/${filename}`,
    bucket: input.bucket,
    filename,
    size: input.file.size,
    mimeType,
  };
}

export async function readStoredImage(
  bucket: string,
  filename: string
): Promise<{ buffer: Buffer; contentType: string } | null> {
  if (!isValidUploadBucket(bucket)) {
    return null;
  }

  // Strictly block path traversal and unexpected characters
  if (!/^[a-zA-Z0-9._-]+$/.test(filename) || filename.includes("..")) {
    return null;
  }

  const targetPath = path.join(getStorageRootDir(), bucket, filename);
  try {
    let buffer: Buffer;
    if (useBlob()) {
      const blob = await get(`uploads/${bucket}/${filename}`, { access: "private" });
      if (!blob?.stream) return null;
      buffer = Buffer.from(await new Response(blob.stream).arrayBuffer());
    } else {
      buffer = await fs.readFile(targetPath);
    }
    const ext = path.extname(filename).toLowerCase();
    const contentType =
      ext === ".png"
        ? "image/png"
        : ext === ".webp"
          ? "image/webp"
          : ext === ".gif"
            ? "image/gif"
            : "image/jpeg";

    return { buffer, contentType };
  } catch {
    return null;
  }
}
