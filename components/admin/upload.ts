"use client";

import { upload } from "@vercel/blob/client";
import { registerMedia } from "@/app/admin/actions";
import {
  EXTENSION_FOR_TYPE,
  isAllowedUploadType,
  MAX_UPLOAD_BYTES,
  safeBaseName,
} from "@/lib/admin/media-rules";

const ENDPOINT = "/api/admin/upload";

/** Uploads a file and returns its public URL. Uses Vercel Blob when configured, else local dev storage. */
export async function uploadFile(
  file: File,
  blobEnabled: boolean,
): Promise<string> {
  if (!isAllowedUploadType(file.type))
    throw new Error(`File type ${file.type || "unknown"} is not allowed.`);
  if (file.size > MAX_UPLOAD_BYTES)
    throw new Error("File is larger than 25 MB.");

  if (blobEnabled) {
    const blob = await upload(
      `uploads/${safeBaseName(file.name)}.${EXTENSION_FOR_TYPE[file.type]}`,
      file,
      {
        access: "public",
        handleUploadUrl: ENDPOINT,
        contentType: file.type,
      },
    );
    await registerMedia({
      url: blob.url,
      pathname: blob.pathname,
      contentType: file.type,
      size: file.size,
    });
    return blob.url;
  }

  const body = new FormData();
  body.set("file", file);
  const res = await fetch(ENDPOINT, { method: "POST", body });
  const data = (await res.json()) as { url?: string; error?: string };
  if (!res.ok || !data.url) throw new Error(data.error ?? "Upload failed.");
  return data.url;
}
