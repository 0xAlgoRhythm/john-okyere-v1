import "server-only";
import { asc, eq, like } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import {
  type AboutPage,
  aboutPageKey,
  resolveAboutPage,
} from "@/lib/content/about-page";
import type { CollectionKey } from "@/lib/content/collections";
import {
  resolveSiteSettings,
  SITE_SETTINGS_KEY,
  type SiteSettings,
} from "@/lib/content/site-settings";
import {
  applySiteText,
  resolveSiteText,
  siteTextKey,
} from "@/lib/content/site-text";
import { getDb } from "@/lib/db";
import {
  awards,
  experiences,
  highlights,
  research,
  settings,
  works,
  writings,
} from "@/lib/db/schema";
import { DEFAULT_LOCALE, LOCALES, type Locale } from "@/lib/i18n/config";
import {
  LOGOS_KEY,
  type LogoOverride,
  resolveLogoOverrides,
} from "@/lib/logos";
import {
  alignAbout,
  applyEntryTranslation,
  flattenEntry,
  isComplete,
  parseStoredTranslation,
  type StoredTranslation,
} from "@/lib/translate/core";
import {
  fillAboutFromMemory,
  type MemoryLocale,
  memoryForEntry,
} from "@/lib/translate/memory";

/**
 * Public, read-only queries. Results are cached under CONTENT_TAG and the
 * admin actions invalidate that tag on every save, so the public site is fast
 * and still shows edits immediately. Drafts are never returned here.
 */

export const CONTENT_TAG = "content";

type Public<T> = Omit<T, "createdAt" | "updatedAt" | "draft">;

/** An entry in the language it is shown in: `lang` is the requested language when a full translation exists, else "en". */
export type Localized<T> = T & {
  lang: Locale;
  /** Language of the long article body when it differs from `lang` (built-in translations leave long bodies in English) */
  bodyLang?: Locale;
};

export type Work = Public<typeof works.$inferSelect>;
export type Writing = Public<typeof writings.$inferSelect>;
export type Research = Public<typeof research.$inferSelect>;
export type Experience = Public<typeof experiences.$inferSelect>;
export type Award = Public<typeof awards.$inferSelect>;
export type Highlight = Public<typeof highlights.$inferSelect>;

function strip<T extends { createdAt: Date; updatedAt: Date; draft: boolean }>(
  rows: T[],
): Public<T>[] {
  return rows
    .filter((r) => !r.draft)
    .map(({ createdAt: _c, updatedAt: _u, draft: _d, ...rest }) => rest);
}

function cached<T>(name: string, fn: () => Promise<T>): () => Promise<T> {
  return unstable_cache(fn, ["content", name], { tags: [CONTENT_TAG] });
}

/** Newest first by the `date` text field (YYYY-MM-DD) */
function byDateDesc<T extends { date: string }>(a: T, b: T): number {
  return new Date(b.date).getTime() - new Date(a.date).getTime();
}

const rawWorks = cached("works", async (): Promise<Work[]> => {
  const db = await getDb();
  return strip(
    await db.select().from(works).orderBy(asc(works.sort), asc(works.title)),
  );
});

const rawWritings = cached("writings", async (): Promise<Writing[]> => {
  const db = await getDb();
  return strip(await db.select().from(writings)).sort(byDateDesc);
});

const rawResearch = cached("research", async (): Promise<Research[]> => {
  const db = await getDb();
  return strip(await db.select().from(research)).sort(byDateDesc);
});

const rawExperiences = cached(
  "experiences",
  async (): Promise<Experience[]> => {
    const db = await getDb();
    return strip(await db.select().from(experiences));
  },
);

const rawAwards = cached("awards", async (): Promise<Award[]> => {
  const db = await getDb();
  return strip(await db.select().from(awards).orderBy(asc(awards.sort)));
});

const rawHighlights = cached("highlights", async (): Promise<Highlight[]> => {
  const db = await getDb();
  return strip(
    await db.select().from(highlights).orderBy(asc(highlights.sort)),
  );
});

/**
 * One raw row from the settings table, cached per key. Stored as-is and
 * resolved against defaults after the cache, so a schema change never serves a stale shape.
 */
const getStoredSetting = unstable_cache(
  async (key: string): Promise<unknown> => {
    const db = await getDb();
    const [row] = await db.select().from(settings).where(eq(settings.key, key));
    return row?.value ?? null;
  },
  ["content", "setting-raw"],
  { tags: [CONTENT_TAG] },
);

/** Logos set from Admin → Logos (empty until the owner adds some). */
export async function getLogoOverrides(): Promise<LogoOverride[]> {
  return resolveLogoOverrides(await getStoredSetting(LOGOS_KEY));
}

/** Site settings with defaults filled in, with the words in the requested language. */
export async function getSiteSettings(
  locale: Locale = DEFAULT_LOCALE,
): Promise<SiteSettings> {
  const base = resolveSiteSettings(await getStoredSetting(SITE_SETTINGS_KEY));
  if (locale === "en") return base;
  return applySiteText(
    base,
    resolveSiteText(locale, await getStoredSetting(siteTextKey(locale))),
  );
}

/**
 * Stored translations of one collection in one language, keyed by entry id.
 * Rows are named tr:<collection>:<id>:<lang> (see lib/translate/service.ts).
 */
const getEntryTranslations = unstable_cache(
  async (
    collection: CollectionKey,
    locale: Locale,
  ): Promise<Record<string, StoredTranslation>> => {
    const db = await getDb();
    const rows = await db
      .select()
      .from(settings)
      .where(like(settings.key, `tr:${collection}:%:${locale}`));
    const out: Record<string, StoredTranslation> = {};
    for (const row of rows) {
      const id = row.key.split(":")[2];
      if (id) out[id] = parseStoredTranslation(row.value);
    }
    return out;
  },
  ["content", "entry-translations"],
  { tags: [CONTENT_TAG] },
);

/** Puts in the translation of each entry that is fully translated; others stay English. */
async function localize<T extends { id: string }>(
  collection: CollectionKey,
  rows: T[],
  locale: Locale,
): Promise<Localized<T>[]> {
  if (locale === "en")
    return rows.map((row) => ({ ...row, lang: "en" as Locale }));
  const translations = await getEntryTranslations(collection, locale);
  return rows.map((row) => {
    const stored = translations[row.id];
    const source = flattenEntry(collection, row as Record<string, unknown>);
    if (Object.keys(source).length === 0) {
      return { ...row, lang: "en" as Locale };
    }
    // 1. A full translation saved in the database (AI or hand-edited) always wins
    if (stored && isComplete(source, stored)) {
      return {
        ...applyEntryTranslation(collection, row, stored.fields),
        lang: locale,
      };
    }
    // 2. Otherwise the built-in translation, if it covers every text field of the current English
    const memory = memoryForEntry(
      collection,
      row as Record<string, unknown>,
      locale as MemoryLocale,
    );
    if (memory.complete) {
      return {
        ...applyEntryTranslation(collection, row, memory.fields),
        lang: locale,
        bodyLang: memory.bodyMissing ? ("en" as Locale) : locale,
      };
    }
    return { ...row, lang: "en" as Locale };
  });
}

/** The languages one entry can be read in (English plus every complete translation). */
export async function entryLocales(
  collection: CollectionKey,
  entry: { id: string },
): Promise<Locale[]> {
  const source = flattenEntry(collection, entry as Record<string, unknown>);
  const out: Locale[] = ["en"];
  if (Object.keys(source).length === 0) return out;
  for (const locale of LOCALES) {
    if (locale === "en") continue;
    const stored = (await getEntryTranslations(collection, locale))[entry.id];
    if (stored && isComplete(source, stored)) out.push(locale);
    else if (
      memoryForEntry(
        collection,
        entry as Record<string, unknown>,
        locale as MemoryLocale,
      ).complete
    )
      out.push(locale);
  }
  return out;
}

export async function getWorks(
  locale: Locale = DEFAULT_LOCALE,
): Promise<Localized<Work>[]> {
  return localize("works", await rawWorks(), locale);
}
export async function getWritings(
  locale: Locale = DEFAULT_LOCALE,
): Promise<Localized<Writing>[]> {
  return localize("writings", await rawWritings(), locale);
}
export async function getResearch(
  locale: Locale = DEFAULT_LOCALE,
): Promise<Localized<Research>[]> {
  return localize("research", await rawResearch(), locale);
}
export async function getExperiences(
  locale: Locale = DEFAULT_LOCALE,
): Promise<Localized<Experience>[]> {
  return localize("experiences", await rawExperiences(), locale);
}
export async function getAwards(
  locale: Locale = DEFAULT_LOCALE,
): Promise<Localized<Award>[]> {
  return localize("awards", await rawAwards(), locale);
}
export async function getHighlights(
  locale: Locale = DEFAULT_LOCALE,
): Promise<Localized<Highlight>[]> {
  return localize("highlights", await rawHighlights(), locale);
}

export async function getWork(
  slug: string,
  locale: Locale = DEFAULT_LOCALE,
): Promise<Localized<Work> | undefined> {
  return (await getWorks(locale)).find((w) => w.slug === slug);
}

export async function getWriting(
  slug: string,
  locale: Locale = DEFAULT_LOCALE,
): Promise<Localized<Writing> | undefined> {
  return (await getWritings(locale)).find((w) => w.slug === slug);
}

export async function getResearchPaper(
  slug: string,
  locale: Locale = DEFAULT_LOCALE,
): Promise<Localized<Research> | undefined> {
  return (await getResearch(locale)).find((r) => r.slug === slug);
}

/** /about page content in the requested language, with defaults filled in. */
export async function getAboutPage(
  locale: Locale = DEFAULT_LOCALE,
): Promise<AboutPage> {
  const stored = await getStoredSetting(aboutPageKey(locale));
  if (locale === "en") return resolveAboutPage(stored);
  // Translations follow the current English page (structure, photos, which text is current)
  const [storedEnglish, storedSources] = await Promise.all([
    getStoredSetting(aboutPageKey("en")),
    getStoredSetting(`tr-src:${aboutPageKey(locale)}`),
  ]);
  const english = resolveAboutPage(storedEnglish);
  const translated = stored ? resolveAboutPage(stored, english) : null;
  const aligned = alignAbout(
    english,
    translated,
    parseStoredTranslation({ fields: {}, sources: storedSources }).sources,
  );
  // Anything still in English gets the built-in translation, if there is one
  return fillAboutFromMemory(english, aligned, locale as MemoryLocale);
}
