import { inArray } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { LanguageTabs } from "@/components/admin/language-tabs";
import { SiteTextForm } from "@/components/admin/site-text-form";
import { cardClass } from "@/components/admin/styles";
import { TranslateNow } from "@/components/admin/translate-now";
import { requireAdmin } from "@/lib/auth/session";
import {
  resolveSiteSettings,
  SITE_SETTINGS_KEY,
} from "@/lib/content/site-settings";
import {
  englishSiteText,
  isTranslatedLocale,
  resolveSiteText,
  siteTextKey,
  TRANSLATED_LOCALES,
} from "@/lib/content/site-text";
import { getDb } from "@/lib/db";
import { settings } from "@/lib/db/schema";
import { LOCALE_INFO } from "@/lib/i18n/config";
import { getTranslationStatus } from "@/lib/translate/service";

// Saves translate into Portuguese and Spanish in the background (after()); give that time to finish
export const maxDuration = 300;

export const metadata: Metadata = { title: "Translations" };

const LANGUAGES = TRANSLATED_LOCALES.map((code) => ({
  code,
  label: LOCALE_INFO[code].name,
}));

export default async function TranslationsPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  await requireAdmin();
  const { lang: rawLang } = await searchParams;
  const lang = isTranslatedLocale(rawLang) ? rawLang : "pt";
  const db = await getDb();
  const rows = await db
    .select()
    .from(settings)
    .where(inArray(settings.key, [SITE_SETTINGS_KEY, siteTextKey(lang)]));
  const site = resolveSiteSettings(
    rows.find((r) => r.key === SITE_SETTINGS_KEY)?.value,
  );
  const stored = rows.find((r) => r.key === siteTextKey(lang))?.value;
  const english = englishSiteText(site);
  const status = await getTranslationStatus();

  return (
    <div className="space-y-10 max-w-3xl">
      <header className="space-y-4">
        <div className="space-y-1">
          <h1 className="font-display text-4xl font-light tracking-tight">
            Translations
          </h1>
          <p className="text-sm text-muted-foreground">
            The words on your home page in {LOCALE_INFO[lang].name}, at{" "}
            <a
              href={`/${lang}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline-offset-4 hover:underline"
            >
              /{lang}
            </a>
            .
          </p>
        </div>
      </header>

      <section
        className={`${cardClass} space-y-4`}
        aria-labelledby="auto-title"
      >
        <div className="space-y-1">
          <h2 id="auto-title" className="text-base font-medium text-foreground">
            Automatic translation
          </h2>
          <p className="text-sm text-muted-foreground">
            Write in English everywhere in this dashboard. When you save, the AI
            you chose in Settings (Gemini, ChatGPT or Claude) translates the
            change into Portuguese and Spanish in the background, usually within
            a minute; until then visitors see English. Corrections you make
            below or in the About page tabs are kept until you change the
            English they came from.
          </p>
        </div>
        {!status.configured && (
          <p className="text-sm text-destructive">
            Translation is off: add an AI key in{" "}
            <Link
              href="/admin/settings#translation"
              className="border-b border-dashed border-current"
            >
              Settings
            </Link>
            .
          </p>
        )}
        <p className="text-sm text-foreground">
          {status.pending.length === 0
            ? `All ${status.upToDate} items are translated.`
            : `${status.upToDate} up to date, ${status.pending.length} waiting.`}
        </p>
        {status.pending.length > 0 && (
          <ul className="max-h-48 overflow-y-auto text-sm text-muted-foreground space-y-1">
            {status.pending.map((item) => (
              <li key={item.key}>
                {item.label}{" "}
                <span className="text-xs">
                  ({item.locales.map((l) => l.toUpperCase()).join(", ")})
                </span>
              </li>
            ))}
          </ul>
        )}
        {status.pending.length > 0 && (
          <TranslateNow disabled={!status.configured} />
        )}
      </section>

      <div className="space-y-3">
        <h2 className="text-base font-medium text-foreground">
          Home page words
        </h2>
        <LanguageTabs
          base="/admin/translations"
          current={lang}
          languages={LANGUAGES}
        />
      </div>
      <SiteTextForm
        key={lang}
        lang={lang}
        text={resolveSiteText(lang, stored)}
        english={english}
        version={
          rows
            .find((r) => r.key === siteTextKey(lang))
            ?.updatedAt.toISOString() ?? ""
        }
      />
    </div>
  );
}
