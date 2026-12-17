import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import { AboutPageForm } from "@/components/admin/about-page-form";
import { isBlobEnabled } from "@/lib/admin/entries";
import { requireAdmin } from "@/lib/auth/session";
import { ABOUT_PAGE_KEY, resolveAboutPage } from "@/lib/content/about-page";
import { getDb } from "@/lib/db";
import { settings } from "@/lib/db/schema";

export const metadata: Metadata = { title: "About page" };

export default async function AdminAboutPage() {
  // Layouts are skipped on client navigation; every page checks the session itself
  await requireAdmin();
  const db = await getDb();
  const [row] = await db
    .select()
    .from(settings)
    .where(eq(settings.key, ABOUT_PAGE_KEY));
  return (
    <div className="space-y-10 max-w-3xl">
      <header className="space-y-1">
        <h1 className="font-display text-4xl font-light tracking-tight">About page</h1>
        <p className="text-sm text-muted-foreground">
          Your story, education and photos on{" "}
          <a href="/about" target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
            /about
          </a>
          .
        </p>
      </header>
      <AboutPageForm about={resolveAboutPage(row?.value)} blobEnabled={isBlobEnabled()} />
    </div>
  );
}
