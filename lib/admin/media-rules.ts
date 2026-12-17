/** Upload rules shared by the upload route and the media actions. */

export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

export const ALLOWED_UPLOAD_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "image/svg+xml",
  "application/pdf",
  "video/mp4",
  "video/webm",
] as const;

/** File extension written for each allowed type (never taken from the uploaded name). */
export const EXTENSION_FOR_TYPE: Record<
  (typeof ALLOWED_UPLOAD_TYPES)[number],
  string
> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
  "image/svg+xml": "svg",
  "application/pdf": "pdf",
  "video/mp4": "mp4",
  "video/webm": "webm",
};

export function isAllowedUploadType(
  type: string,
): type is (typeof ALLOWED_UPLOAD_TYPES)[number] {
  return (ALLOWED_UPLOAD_TYPES as readonly string[]).includes(type);
}

/**
 * The Vercel Blob store host for this project, derived from the token
 * (vercel_blob_rw_<storeId>_<secret>). Null when Blob is not configured.
 */
export function blobStoreHost(token: string | undefined): string | null {
  const storeId = token?.match(/^vercel_blob_rw_([a-z0-9]+)_/i)?.[1];
  return storeId
    ? `${storeId.toLowerCase()}.public.blob.vercel-storage.com`
    : null;
}

/**
 * URLs we created: our own Vercel Blob store, or /uploads/ files in local dev.
 * Pass storeHost from blobStoreHost(); when unknown, any Blob host is accepted.
 */
export function isOwnMediaUrl(url: string, storeHost?: string | null): boolean {
  if (url.startsWith("/uploads/") && !url.includes("..")) return true;
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") return false;
    return storeHost
      ? u.hostname === storeHost
      : u.hostname.endsWith(".public.blob.vercel-storage.com");
  } catch {
    return false;
  }
}

/** Readable, filesystem- and URL-safe base name (extension is added from the MIME type). */
export function safeBaseName(name: string): string {
  const dot = name.lastIndexOf(".");
  const base = (dot > 0 ? name.slice(0, dot) : name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return base || "file";
}
