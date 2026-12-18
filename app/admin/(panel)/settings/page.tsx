import { inArray } from "drizzle-orm";
import type { Metadata } from "next";
import { ContactSettingsForm } from "@/components/admin/contact-settings-form";
import { MaintenanceForm } from "@/components/admin/maintenance-form";
import { PasswordForm } from "@/components/admin/password-form";
import { SettingsForm } from "@/components/admin/settings-form";
import { cardClass, helpClass } from "@/components/admin/styles";
import { TranslationSettingsForm } from "@/components/admin/translation-settings-form";
import { isBlobEnabled } from "@/lib/admin/entries";
import { requireAdmin } from "@/lib/auth/session";
import { getContactConfig } from "@/lib/contact/config";
import {
  resolveSiteSettings,
  SITE_SETTINGS_KEY,
} from "@/lib/content/site-settings";
import { getDb } from "@/lib/db";
import { settings } from "@/lib/db/schema";
import { MAINTENANCE_KEY, resolveMaintenance } from "@/lib/maintenance";
import {
  PROVIDER_INFO,
  PROVIDERS,
  type Provider,
} from "@/lib/translate/providers";
import { getTranslationConfig } from "@/lib/translate/settings";

// Saves translate into Portuguese and Spanish in the background (after()); give that time to finish
export const maxDuration = 300;

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  // Layouts are skipped on client navigation; every page checks the session itself
  const me = await requireAdmin();
  if (me.role !== "owner") {
    return (
      <div className="space-y-10 max-w-3xl">
        <header className="space-y-1">
          <h1 className="font-display text-4xl font-light tracking-tight">
            Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Site settings, API keys and maintenance mode are managed by the
            owner. You can change your password here.
          </p>
        </header>
        <section className={`${cardClass} space-y-5`}>
          <h2 className="text-base font-medium text-foreground">
            Change password
          </h2>
          <PasswordForm />
        </section>
      </div>
    );
  }
  const db = await getDb();
  const [rows, translation] = await Promise.all([
    db
      .select()
      .from(settings)
      .where(inArray(settings.key, [SITE_SETTINGS_KEY, MAINTENANCE_KEY])),
    getTranslationConfig(),
  ]);
  const byKey = new Map(rows.map((r) => [r.key, r.value]));
  const contactConfig = await getContactConfig();
  const maintenance = resolveMaintenance(byKey.get(MAINTENANCE_KEY));
  return (
    <div className="space-y-10 max-w-3xl">
      <header className="space-y-1">
        <h1 className="font-display text-4xl font-light tracking-tight">
          Settings
        </h1>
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
            <span
              className={
                maintenance.enabled
                  ? "text-destructive"
                  : "text-muted-foreground"
              }
            >
              (
              {maintenance.enabled
                ? "on: visitors see the back soon page"
                : "off"}
              )
            </span>
          </h2>
        </div>
        <MaintenanceForm
          enabled={maintenance.enabled}
          message={maintenance.message}
        />
      </section>
      <section id="contact" className={`${cardClass} space-y-5`}>
        <div className="space-y-1">
          <h2 className="text-base font-medium text-foreground">
            Contact messages
          </h2>
          <p className={helpClass}>
            Each message is saved under Messages and emailed to
            hello@johnokyere.xyz. If the first sender fails, the other one is
            used.
          </p>
        </div>
        <ContactSettingsForm
          provider={contactConfig.primary}
          resendReady={Boolean(contactConfig.resendKey)}
          web3formsReady={Boolean(contactConfig.web3formsKey)}
        />
      </section>
      <section id="translation" className={`${cardClass} space-y-5`}>
        <div className="space-y-1">
          <h2 className="text-base font-medium text-foreground">Translation</h2>
          <p className={helpClass}>
            An AI provider (Gemini, ChatGPT or Claude) translates what you write
            here into Portuguese and Spanish. Gemini and Claude Haiku are the
            cheapest choices. Free-tier text may be used by the provider to
            improve its models, which is fine for public pages.
          </p>
        </div>
        <TranslationSettingsForm
          provider={translation.provider}
          auto={translation.auto}
          order={PROVIDERS}
          providers={
            Object.fromEntries(
              PROVIDERS.map((p: Provider) => [
                p,
                {
                  label: PROVIDER_INFO[p].label,
                  keyHint: PROVIDER_INFO[p].keyHint,
                  models: PROVIDER_INFO[p].models,
                  masked: translation.keys[p].masked,
                  source: translation.keys[p].source,
                  model: translation.models[p],
                },
              ]),
            ) as Record<
              Provider,
              {
                label: string;
                keyHint: string;
                models: readonly { id: string; label: string }[];
                masked: string | null;
                source: "env" | "admin" | null;
                model: string;
              }
            >
          }
        />
      </section>
      <SettingsForm
        settings={resolveSiteSettings(byKey.get(SITE_SETTINGS_KEY))}
        version={
          rows
            .find((r) => r.key === SITE_SETTINGS_KEY)
            ?.updatedAt.toISOString() ?? ""
        }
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
