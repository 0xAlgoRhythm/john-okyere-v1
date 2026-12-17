import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import { PasswordForm } from "@/components/admin/password-form";
import { SettingsForm } from "@/components/admin/settings-form";
import { cardClass } from "@/components/admin/styles";
import { isBlobEnabled } from "@/lib/admin/entries";
import { requireAdmin } from "@/lib/auth/session";
import {
  resolveSiteSettings,
  SITE_SETTINGS_KEY,
} from "@/lib/content/site-settings";
import { getDb } from "@/lib/db";
import { settings } from "@/lib/db/schema";

// Saves translate into Portuguese and Spanish in the background (after()); give that time to finish
export const maxDuration = 300;

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  // Layouts are skipped on client navigation; every page checks the session itself
  await requireAdmin();
  const db = await getDb();
  const [row] = await db
    .select()
    .from(settings)
    .where(eq(settings.key, SITE_SETTINGS_KEY));
  return (
    <div className="space-y-10 max-w-3xl">
      <header className="space-y-1">
        <h1 className="font-display text-4xl font-light tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Site identity, SEO and links shown across the site.
        </p>
      </header>
      <SettingsForm
        settings={resolveSiteSettings(row?.value)}
        blobEnabled={isBlobEnabled()}
      />
      <section className={`${cardClass} space-y-5`}>
        <h2 className="text-base font-medium text-foreground">
          Change password
        </h2>
        <PasswordForm />
      </section>
    </div>
  );
}
