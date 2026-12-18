import { inArray } from "drizzle-orm";
import type { Metadata } from "next";
import { AboutPageForm } from "@/components/admin/about-page-form";
import { LanguageTabs } from "@/components/admin/language-tabs";
import { isBlobEnabled } from "@/lib/admin/entries";
import { requireAdmin } from "@/lib/auth/session";
import { aboutPageKey, resolveAboutPage } from "@/lib/content/about-page";
import { getDb } from "@/lib/db";
import { settings } from "@/lib/db/schema";
import {
  isLocale,
  LOCALE_INFO,
  LOCALES,
  localizePath,
} from "@/lib/i18n/config";
import { alignAbout, parseStoredTranslation } from "@/lib/translate/core";

// Saves translate into Portuguese and Spanish in the background (after()); give that time to finish
export const maxDuration = 300;

export const metadata: Metadata = { title: "About page" };

const LANGUAGES = LOCALES.map((code) => ({
  code,
  label: LOCALE_INFO[code].name,
}));

export default async function AdminAboutPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  // Layouts are skipped on client navigation; every page checks the session itself
  await requireAdmin();
  const { lang: rawLang } = await searchParams;
  const lang = isLocale(rawLang) ? rawLang : "en";
  const db = await getDb();
  const rows = await db
    .select()
    .from(settings)
    .where(
      inArray(settings.key, [
        aboutPageKey("en"),
        aboutPageKey(lang),
        `tr-src:${aboutPageKey(lang)}`,
      ]),
    );
  const byKey = new Map(rows.map((r) => [r.key, r.value]));
  const english = resolveAboutPage(byKey.get(aboutPageKey("en")));
  // Portuguese and Spanish show what visitors see: the English structure with the current wording
  const stored = byKey.get(aboutPageKey(lang));
  const about =
    lang === "en"
      ? english
      : alignAbout(
          english,
          stored ? resolveAboutPage(stored, english) : null,
          parseStoredTranslation({
            fields: {},
            sources: byKey.get(`tr-src:${aboutPageKey(lang)}`),
          }).sources,
        );
  const publicPath = localizePath(lang, "/about");
  return (
    <div className="space-y-10 max-w-3xl">
      <header className="space-y-4">
        <div className="space-y-1">
          <h1 className="font-display text-4xl font-light tracking-tight">
            About page
          </h1>
          <p className="text-sm text-muted-foreground">
            Your story, education and photos on{" "}
            <a
              href={publicPath}
              target="_blank"
              rel="noopener noreferrer"
              className="underline-offset-4 hover:underline"
            >
              {publicPath}
            </a>
            . Write in English: Portuguese and Spanish are translated
            automatically when you save. Use their tabs to correct the wording;
            photos and chapter order always follow English.
          </p>
        </div>
        <LanguageTabs
          base="/admin/about"
          current={lang}
          languages={LANGUAGES}
        />
      </header>
      <AboutPageForm
        key={lang}
        lang={lang}
        about={about}
        blobEnabled={isBlobEnabled()}
        version={
          rows
            .find((r) => r.key === aboutPageKey(lang))
            ?.updatedAt.toISOString() ?? ""
        }
      />
    </div>
  );
}
