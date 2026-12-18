import { desc } from "drizzle-orm";
import type { Metadata } from "next";
import { MediaLibrary } from "@/components/admin/media-library";
import { isBlobEnabled } from "@/lib/admin/entries";
import { requireAdmin } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { media } from "@/lib/db/schema";

export const metadata: Metadata = { title: "Media" };

export default async function MediaPage() {
  // Layouts are skipped on client navigation; every page checks the session itself
  await requireAdmin();
  const db = await getDb();
  const items = await db
    .select({
      id: media.id,
      url: media.url,
      pathname: media.pathname,
      contentType: media.contentType,
      size: media.size,
    })
    .from(media)
    .orderBy(desc(media.createdAt));
  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="font-display text-4xl font-light tracking-tight">
          Media
        </h1>
        <p className="text-sm text-muted-foreground">
          Upload files, then paste the URL into any image field, or into MDX as{" "}
          <code className="font-mono text-xs">
            {'<ImageShell imageUrl="…" />'}
          </code>
          .
        </p>
      </header>
      <MediaLibrary items={items} blobEnabled={isBlobEnabled()} />
    </div>
  );
}
