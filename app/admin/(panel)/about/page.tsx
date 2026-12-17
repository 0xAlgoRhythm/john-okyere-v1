import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import { AboutPageForm } from "@/components/admin/about-page-form";
import { LanguageTabs } from "@/components/admin/language-tabs";
import { isBlobEnabled } from "@/lib/admin/entries";
import { requireAdmin } from "@/lib/auth/session";
import { aboutPageKey, resolveAboutPage } from "@/lib/content/about-page";
import { defaultAboutPageTranslations } from "@/lib/content/about-page-translations";
import { getDb } from "@/lib/db";
import { settings } from "@/lib/db/schema";
import { isLocale, LOCALE_INFO, LOCALES, localizePath } from "@/lib/i18n/config";

// Saves translate into Portuguese and Spanish in the background (after()); give that time to finish
export const maxDuration = 300;

export const metadata: Metadata = { title: "About page" };

const LANGUAGES = LOCALES.map((code) => ({ code, label: LOCALE_INFO[code].name }));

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
  const [row] = await db
    .select()
    .from(settings)
    .where(eq(settings.key, aboutPageKey(lang)));
  const about =
    lang === "en"
      ? resolveAboutPage(row?.value)
      : resolveAboutPage(row?.value, defaultAboutPageTranslations[lang]);
  const publicPath = localizePath(lang, "/about");
  return (
    <div className="space-y-10 max-w-3xl">
      <header className="space-y-4">
        <div className="space-y-1">
          <h1 className="font-display text-4xl font-light tracking-tight">About page</h1>
          <p className="text-sm text-muted-foreground">
            Your story, education and photos on{" "}
            <a href={publicPath} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
              {publicPath}
            </a>
            . Write in English: Portuguese and Spanish are translated automatically when you save. Use their tabs to correct the wording; photos and chapter order always follow English.
          </p>
        </div>
        <LanguageTabs base="/admin/about" current={lang} languages={LANGUAGES} />
      </header>
      <AboutPageForm key={lang} lang={lang} about={about} blobEnabled={isBlobEnabled()} />
    </div>
  );
}
