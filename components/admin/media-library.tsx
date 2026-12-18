"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { deleteMedia } from "@/app/admin/actions";
import { cardClass } from "@/components/admin/styles";
import { uploadFile } from "@/components/admin/upload";
import { Button } from "@/components/ui/button";

export interface MediaItem {
  id: string;
  url: string;
  pathname: string;
  contentType: string | null;
  size: number | null;
}

interface MediaLibraryProps {
  items: MediaItem[];
  blobEnabled: boolean;
}

function formatSize(bytes: number | null): string {
  if (bytes === null) return "";
  return bytes > 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.ceil(bytes / 1024)} KB`;
}

export function MediaLibrary({ items, blobEnabled }: MediaLibraryProps) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  async function onFiles(files: FileList | null): Promise<void> {
    if (!files?.length) return;
    setBusy(true);
    const failures: string[] = [];
    for (const file of Array.from(files)) {
      setStatus(`Uploading ${file.name}…`);
      try {
        await uploadFile(file, blobEnabled);
      } catch (e: unknown) {
        failures.push(
          `${file.name}: ${e instanceof Error ? e.message : "failed"}`,
        );
      }
    }
    setBusy(false);
    setStatus(failures.length ? failures.join(" · ") : "Upload complete.");
    if (fileRef.current) fileRef.current.value = "";
    router.refresh();
  }

  async function copy(url: string): Promise<void> {
    await navigator.clipboard.writeText(url);
    setCopied(url);
  }

  function remove(item: MediaItem): void {
    if (
      !window.confirm(
        `Delete ${item.pathname}? Pages still using this URL will show a broken file.`,
      )
    )
      return;
    startTransition(async () => {
      await deleteMedia(item.id);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className={`${cardClass} flex flex-wrap items-center gap-3`}>
        <Button
          type="button"
          disabled={busy}
          onClick={() => fileRef.current?.click()}
        >
          {busy ? "Uploading…" : "Upload files"}
        </Button>
        <input
          ref={fileRef}
          type="file"
          multiple
          className="hidden"
          aria-label="Choose files to upload"
          onChange={(e) => onFiles(e.target.files)}
        />
        <span className="text-xs text-muted-foreground">
          Images, PDF, MP4/WebM · up to 25 MB each
        </span>
        {status && (
          <span role="status" className="text-xs text-foreground basis-full">
            {status}
          </span>
        )}
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">No uploads yet.</p>
      ) : (
        <ul className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {items.map((item) => (
            <li
              key={item.id}
              className="rounded-xl border border-border bg-accent/5 p-2 space-y-2"
            >
              <div className="aspect-video bg-background flex items-center justify-center overflow-hidden">
                {item.contentType?.startsWith("image/") ? (
                  // biome-ignore lint/performance/noImgElement: thumbnails of uploaded files in the admin only
                  <img
                    src={item.url}
                    alt={item.pathname}
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <span className="text-xs text-muted-foreground">
                    {item.contentType ?? "file"}
                  </span>
                )}
              </div>
              <p
                className="truncate text-xs text-muted-foreground"
                title={item.pathname}
              >
                {item.pathname} {formatSize(item.size)}
              </p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => copy(item.url)}
                >
                  {copied === item.url ? "Copied" : "Copy URL"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={() => remove(item)}
                >
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
