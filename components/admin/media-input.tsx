"use client";

import { useId, useRef, useState } from "react";
import { inputClass } from "@/components/admin/styles";
import { uploadFile } from "@/components/admin/upload";
import { Button } from "@/components/ui/button";

interface MediaInputProps {
  name: string;
  defaultValue: string;
  blobEnabled: boolean;
  invalid?: boolean;
  describedBy?: string;
  id?: string;
}

function isImage(url: string): boolean {
  return /\.(png|jpe?g|webp|gif|avif|svg)(\?|$)/i.test(url);
}

/** URL field with an Upload button and a small preview. */
export function MediaInput({
  name,
  defaultValue,
  blobEnabled,
  invalid,
  describedBy,
  id,
}: MediaInputProps) {
  const [value, setValue] = useState(defaultValue);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const fileId = useId();

  async function onFile(file: File | undefined): Promise<void> {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      setValue(await uploadFile(file, blobEnabled));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    // data-uploading lets the form refuse to save until the new file's address is in place
    <div className="space-y-2" data-uploading={busy ? "true" : undefined}>
      <div className="flex gap-2">
        <input
          id={id}
          name={name}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="https://… or /images/…"
          className={inputClass}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
        />
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={() => fileRef.current?.click()}
        >
          {busy ? "Uploading…" : "Upload"}
        </Button>
        <input
          id={fileId}
          ref={fileRef}
          type="file"
          className="hidden"
          aria-label={`Upload file for ${name}`}
          onChange={(e) => onFile(e.target.files?.[0])}
        />
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
      {value && isImage(value) && (
        // biome-ignore lint/performance/noImgElement: admin preview of arbitrary URLs; next/image would need every host allow-listed
        <img
          src={value}
          alt=""
          className="h-24 w-auto rounded-xl border border-border object-contain bg-background"
        />
      )}
    </div>
  );
}
