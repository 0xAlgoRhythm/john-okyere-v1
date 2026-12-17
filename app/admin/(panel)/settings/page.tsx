import { inArray } from "drizzle-orm";
import type { Metadata } from "next";
import { MaintenanceForm } from "@/components/admin/maintenance-form";
import { PasswordForm } from "@/components/admin/password-form";
import { SettingsForm } from "@/components/admin/settings-form";
import { cardClass, helpClass } from "@/components/admin/styles";
import { TranslationSettingsForm } from "@/components/admin/translation-settings-form";
import { isBlobEnabled } from "@/lib/admin/entries";
import { requireAdmin } from "@/lib/auth/session";
import {
  resolveSiteSettings,
  SITE_SETTINGS_KEY,
} from "@/lib/content/site-settings";
import { getDb } from "@/lib/db";
import { settings } from "@/lib/db/schema";
import { MAINTENANCE_KEY, resolveMaintenance } from "@/lib/maintenance";
import {
  GEMINI_MODELS,
  getGeminiConfig,
  maskKey,
} from "@/lib/translate/settings";

// Saves translate into Portuguese and Spanish in the background (after()); give that time to finish
export const maxDuration = 300;

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  // Layouts are skipped on client navigation; every page checks the session itself
  await requireAdmin();
  const db = await getDb();
  const [rows, gemini] = await Promise.all([
    db
      .select()
      .from(settings)
      .where(inArray(settings.key, [SITE_SETTINGS_KEY, MAINTENANCE_KEY])),
    getGeminiConfig(),
  ]);
  const byKey = new Map(rows.map((r) => [r.key, r.value]));
  const maintenance = resolveMaintenance(byKey.get(MAINTENANCE_KEY));
  return (
    <div className="space-y-10 max-w-3xl">
      <header className="space-y-1">
        <h1 className="font-display text-4xl font-light tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Site identity, SEO and links shown across the site.
        </p>
      </header>
      <section
        id="maintenance"
        className={`${cardClass} space-y-5 ${maintenance.enabled ? "border-destructive/50" : ""}`}
      >
        <div className="space-y-1">
          <h2 className="text-base font-medium text-foreground">
            Maintenance mode{" "}
            <span className={maintenance.enabled ? "text-destructive" : "text-muted-foreground"}>
              ({maintenance.enabled ? "on: visitors see the back soon page" : "off"})
            </span>
          </h2>
        </div>
        <MaintenanceForm enabled={maintenance.enabled} message={maintenance.message} />
      </section>
      <section id="translation" className={`${cardClass} space-y-5`}>
        <div className="space-y-1">
          <h2 className="text-base font-medium text-foreground">Translation</h2>
          <p className={helpClass}>
            Google Gemini translates what you write here into Portuguese and Spanish. The free tier is
            enough for this site; Google may use free-tier text to improve its models, which is fine for
            public pages.
          </p>
        </div>
        <TranslationSettingsForm
          maskedKey={maskKey(gemini.apiKey)}
          keySource={gemini.keySource}
          model={gemini.model}
          modelFromEnv={Boolean(process.env.GEMINI_MODEL?.trim())}
          auto={gemini.auto}
          models={GEMINI_MODELS}
        />
      </section>
      <SettingsForm
        settings={resolveSiteSettings(byKey.get(SITE_SETTINGS_KEY))}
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
