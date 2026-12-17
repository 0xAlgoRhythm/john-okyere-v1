import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { type HandleUploadBody, handleUpload } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import {
  ALLOWED_UPLOAD_TYPES,
  EXTENSION_FOR_TYPE,
  isAllowedUploadType,
  MAX_UPLOAD_BYTES,
  safeBaseName,
} from "@/lib/admin/media-rules";
import { getCurrentAdmin } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { media } from "@/lib/db/schema";

/**
 * Two modes:
 * - BLOB_READ_WRITE_TOKEN set (Vercel): issues short-lived client-upload tokens,
 *   so files go browser → Vercel Blob directly (no 4.5 MB function body limit).
 * - Not set (local dev only): accepts multipart and writes to public/uploads.
 */

function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false; // malformed Origin header (e.g. "null")
  }
}

/** Parses a JSON body without throwing; returns null when it is missing or invalid. */
async function readJsonBody(
  request: Request,
): Promise<HandleUploadBody | null> {
  try {
    const value: unknown = await request.json();
    return value && typeof value === "object" && "type" in value
      ? (value as HandleUploadBody)
      : null;
  } catch {
    return null;
  }
}

function json(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, { status });
}

export async function POST(request: Request): Promise<NextResponse> {
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
  const body = blobToken ? await readJsonBody(request) : null;

  // Vercel Blob calls back here when an upload completes (deployed only). That
  // call carries no session; handleUpload verifies its signature instead.
  if (body?.type === "blob.upload-completed") {
    try {
      return json(
        await handleUpload({
          body,
          request,
          onBeforeGenerateToken: forbid,
          onUploadCompleted: recordBlob,
        }),
      );
    } catch {
      // Missing or invalid signature: not a genuine Vercel Blob callback
      return json({ error: "Invalid callback." }, 401);
    }
  }

  if (!sameOrigin(request)) return json({ error: "Bad origin." }, 403);
  if (!(await getCurrentAdmin())) return json({ error: "Not signed in." }, 401);

  if (blobToken && !body) return json({ error: "Invalid request body." }, 400);

  if (body) {
    try {
      const result = await handleUpload({
        body,
        request,
        onBeforeGenerateToken: async () => ({
          allowedContentTypes: [...ALLOWED_UPLOAD_TYPES],
          maximumSizeInBytes: MAX_UPLOAD_BYTES,
          addRandomSuffix: true,
        }),
        onUploadCompleted: recordBlob,
      });
      return json(result);
    } catch (error: unknown) {
      return json(
        { error: error instanceof Error ? error.message : "Upload failed." },
        400,
      );
    }
  }

  if (process.env.NODE_ENV === "production") {
    return json({ error: "BLOB_READ_WRITE_TOKEN is not configured." }, 500);
  }
  return saveLocally(request);
}

async function forbid(): Promise<never> {
  throw new Error("Not allowed.");
}

async function recordBlob({
  blob,
}: {
  blob: { url: string; pathname: string; contentType?: string };
}): Promise<void> {
  const db = await getDb();
  await db
    .insert(media)
    .values({
      url: blob.url,
      pathname: blob.pathname,
      contentType: blob.contentType ?? null,
      size: null,
    })
    .onConflictDoNothing();
}

async function saveLocally(request: Request): Promise<NextResponse> {
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return json({ error: "No file." }, 400);
  if (!isAllowedUploadType(file.type))
    return json(
      { error: `File type ${file.type || "unknown"} is not allowed.` },
      400,
    );
  if (file.size > MAX_UPLOAD_BYTES)
    return json({ error: "File is larger than 25 MB." }, 400);

  // Extension comes from the (allow-listed) MIME type, never from the uploaded name
  const name = `${randomBytes(6).toString("hex")}-${safeBaseName(file.name)}.${EXTENSION_FOR_TYPE[file.type]}`;
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));

  const url = `/uploads/${name}`;
  const db = await getDb();
  await db
    .insert(media)
    .values({ url, pathname: name, contentType: file.type, size: file.size })
    .onConflictDoNothing();
  return json({ url });
}
