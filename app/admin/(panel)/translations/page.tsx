import { inArray } from "drizzle-orm";
import type { Metadata } from "next";
import { LanguageTabs } from "@/components/admin/language-tabs";
import { SiteTextForm } from "@/components/admin/site-text-form";
import { requireAdmin } from "@/lib/auth/session";
import { resolveSiteSettings, SITE_SETTINGS_KEY } from "@/lib/content/site-settings";
import {
  isTranslatedLocale,
  resolveSiteText,
  type SiteText,
  siteTextKey,
  TRANSLATED_LOCALES,
} from "@/lib/content/site-text";
import { getDb } from "@/lib/db";
import { settings } from "@/lib/db/schema";
import { LOCALE_INFO } from "@/lib/i18n/config";

export const metadata: Metadata = { title: "Translations" };

const LANGUAGES = TRANSLATED_LOCALES.map((code) => ({ code, label: LOCALE_INFO[code].name }));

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
  const site = resolveSiteSettings(rows.find((r) => r.key === SITE_SETTINGS_KEY)?.value);
  const stored = rows.find((r) => r.key === siteTextKey(lang))?.value;
  const english: SiteText = {
    title: site.title,
    description: site.description,
    location: site.about.location,
    headline: site.about.headline,
    availability: site.about.availability,
    portraitCaption: site.about.portraitCaption,
    bio: site.about.bio,
    services: site.about.services,
  };

  return (
    <div className="space-y-10 max-w-3xl">
      <header className="space-y-4">
        <div className="space-y-1">
          <h1 className="font-display text-4xl font-light tracking-tight">Translations</h1>
          <p className="text-sm text-muted-foreground">
            The words on your home page in {LOCALE_INFO[lang].name}, at{" "}
            <a href={`/${lang}`} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
              /{lang}
            </a>
            . Menus and buttons are translated for you. Work, writing and research stay in English and show a note.
            The About page has its own language tabs.
          </p>
        </div>
        <LanguageTabs base="/admin/translations" current={lang} languages={LANGUAGES} />
      </header>
      <SiteTextForm key={lang} lang={lang} text={resolveSiteText(lang, stored)} english={english} />
    </div>
  );
}
