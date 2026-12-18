import "server-only";
import { eq, inArray, like } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import {
  aboutPageKey,
  aboutPageSchema,
  resolveAboutPage,
} from "@/lib/content/about-page";
import { type CollectionKey, collectionKeys } from "@/lib/content/collections";
import { validateMdx } from "@/lib/content/mdx-pipeline";
import { CONTENT_TAG } from "@/lib/content/queries";
import {
  resolveSiteSettings,
  SITE_SETTINGS_KEY,
} from "@/lib/content/site-settings";
import {
  englishSiteText,
  SITE_TEXT_FIELDS,
  type SiteText,
  siteTextKey,
  siteTextSchema,
  TRANSLATED_LOCALES,
  type TranslatedLocale,
} from "@/lib/content/site-text";
import { tables } from "@/lib/content/tables";
import { getDb } from "@/lib/db";
import { settings } from "@/lib/db/schema";
import {
  isTranslationConfigured,
  TranslationError,
  translateStrings,
} from "@/lib/translate/ai";
import {
  applyAboutTranslation,
  type Flat,
  flattenAbout,
  flattenEntry,
  isMarkdownPath,
  isUpToDate,
  matchEmphasis,
  mergeTranslation,
  parseStoredTranslation,
  planTranslation,
  type StoredTranslation,
} from "@/lib/translate/core";
import { getTranslationConfig } from "@/lib/translate/settings";

/**
 * Automatic Portuguese and Spanish translation of everything written in /admin.
 * Translations live in the settings table, so no schema change is needed:
 *   tr:<collection>:<entry id>:<lang>   entries ({ fields, sources })
 *   site:<lang>, about-page:<lang>      home page words and About page (as before)
 *   tr-src:site:<lang>, tr-src:about-page:<lang>   fingerprints of the English they came from
 * Only fields whose English changed are sent to Gemini, so corrections made by
 * hand in /admin stay until the English they came from changes.
 */

export function entryTranslationKey(
  collection: CollectionKey,
  id: string,
  locale: TranslatedLocale,
): string {
  return `tr:${collection}:${id}:${locale}`;
}

const sourcesKey = (key: string): string => `tr-src:${key}`;

/** Keeps one request well under the model's output limit. */
const MAX_BATCH_CHARS = 12_000;

async function readSettings(keys: string[]): Promise<Map<string, unknown>> {
  if (keys.length === 0) return new Map();
  const db = await getDb();
  const rows = await db
    .select()
    .from(settings)
    .where(inArray(settings.key, keys));
  return new Map(rows.map((r) => [r.key, r.value]));
}

async function writeSetting(key: string, value: unknown): Promise<void> {
  const db = await getDb();
  await db
    .insert(settings)
    .values({ key, value })
    .onConflictDoUpdate({
      target: settings.key,
      set: { value, updatedAt: new Date() },
    });
}

/** Refreshes the public pages after translations were written (also works inside after()). */
export function refreshSite(): void {
  revalidateTag(CONTENT_TAG, { expire: 0 });
  revalidatePath("/", "layout");
}

function batches(
  todo: Flat,
  isMarkdown: (path: string) => boolean,
): { strings: Flat; markdown: boolean }[] {
  const out: { strings: Flat; markdown: boolean }[] = [];
  let current: Flat = {};
  let size = 0;
  for (const [path, text] of Object.entries(todo)) {
    if (isMarkdown(path)) {
      out.push({ strings: { [path]: text }, markdown: true });
      continue;
    }
    if (size + text.length > MAX_BATCH_CHARS && size > 0) {
      out.push({ strings: current, markdown: false });
      current = {};
      size = 0;
    }
    current[path] = text;
    size += text.length;
  }
  if (size > 0) out.push({ strings: current, markdown: false });
  return out;
}

/** Translates what changed; markdown that no longer parses is dropped (the page then shows English). */
async function translateFlat(
  source: Flat,
  existing: StoredTranslation,
  locale: TranslatedLocale,
  isMarkdown: (path: string) => boolean = () => false,
): Promise<StoredTranslation> {
  const plan = planTranslation(source, existing);
  const translated: Flat = {};
  for (const batch of batches(plan.todo, isMarkdown)) {
    const result = await translateStrings(batch.strings, locale, {
      markdown: batch.markdown,
    });
    for (const [path, text] of Object.entries(result)) {
      if (batch.markdown && validateMdx(text) !== null) continue;
      translated[path] = batch.markdown
        ? text
        : matchEmphasis(source[path] ?? "", text);
    }
  }
  return mergeTranslation(source, plan, translated);
}

// ---------------------------------------------------------------------------
// Entries (work, writing, research, experience, awards, highlights)
// ---------------------------------------------------------------------------

async function loadEntry(
  collection: CollectionKey,
  id: string,
): Promise<Record<string, unknown> | null> {
  const db = await getDb();
  const table = tables[collection];
  const [row] = await db.select().from(table).where(eq(table.id, id));
  return (row as Record<string, unknown> | undefined) ?? null;
}

export async function translateEntry(
  collection: CollectionKey,
  id: string,
  locales: readonly TranslatedLocale[] = TRANSLATED_LOCALES,
): Promise<void> {
  const row = await loadEntry(collection, id);
  if (!row || row.draft === true) return;
  const source = flattenEntry(collection, row);
  const keys = locales.map((l) => entryTranslationKey(collection, id, l));
  const stored = await readSettings(keys);
  for (const locale of locales) {
    const key = entryTranslationKey(collection, id, locale);
    const existing = parseStoredTranslation(stored.get(key));
    if (isUpToDate(source, existing)) continue;
    const next = await translateFlat(source, existing, locale, (p) =>
      isMarkdownPath(collection, p),
    );
    await writeSetting(key, next);
  }
}

export async function deleteEntryTranslations(
  collection: CollectionKey,
  id: string,
): Promise<void> {
  const db = await getDb();
  await db
    .delete(settings)
    .where(like(settings.key, `tr:${collection}:${id}:%`));
}

// ---------------------------------------------------------------------------
// Home page words (site:<lang>) and About page (about-page:<lang>)
// ---------------------------------------------------------------------------

export async function translateSiteText(
  locale: TranslatedLocale,
): Promise<void> {
  const key = siteTextKey(locale);
  const stored = await readSettings([SITE_SETTINGS_KEY, key, sourcesKey(key)]);
  const english = englishSiteText(
    resolveSiteSettings(stored.get(SITE_SETTINGS_KEY)),
  );
  const source: Flat = Object.fromEntries(
    Object.entries(english).filter(([, v]) => v.trim()),
  );
  const current = (stored.get(key) ?? {}) as Partial<
    Record<keyof SiteText, unknown>
  >;
  const existing: StoredTranslation = {
    fields: Object.fromEntries(
      Object.entries(current).filter(
        (e): e is [string, string] =>
          typeof e[1] === "string" && e[1].length > 0,
      ),
    ),
    sources: parseStoredSources(stored.get(sourcesKey(key))),
  };
  if (isUpToDate(source, existing)) return;
  const next = await translateFlat(source, existing, locale);
  // Drop anything that breaks the length limits; resolveSiteText then uses the built-in text
  const value: Partial<SiteText> = {};
  for (const field of SITE_TEXT_FIELDS) {
    const text = next.fields[field];
    if (
      text !== undefined &&
      siteTextSchema.shape[field].safeParse(text).success
    )
      value[field] = text;
  }
  const sources = Object.fromEntries(
    Object.entries(next.sources).filter(([path]) => path in value),
  );
  await writeSetting(key, value);
  await writeSetting(sourcesKey(key), sources);
}

function parseStoredSources(value: unknown): Record<string, string> {
  return parseStoredTranslation({ fields: {}, sources: value }).sources;
}

export async function translateAboutPage(
  locale: TranslatedLocale,
): Promise<void> {
  const key = aboutPageKey(locale);
  const englishKey = aboutPageKey("en");
  const stored = await readSettings([englishKey, key, sourcesKey(key)]);
  const english = resolveAboutPage(stored.get(englishKey));
  const source = flattenAbout(english);
  const current = stored.get(key);
  const existing: StoredTranslation = {
    // Only reuse the stored translation where its chapters line up with the English
    fields: current ? flattenAbout(resolveAboutPage(current, english)) : {},
    sources: parseStoredSources(stored.get(sourcesKey(key))),
  };
  // Even when no wording changed, photos, order or chapter count may have: rebuild and compare
  const next = await translateFlat(source, existing, locale);
  const fields = { ...next.fields };
  // A translation longer than a field allows falls back to the English for that field
  for (let attempt = 0; attempt < 20; attempt++) {
    const parsed = aboutPageSchema.safeParse(
      applyAboutTranslation(english, fields),
    );
    if (parsed.success) break;
    for (const issue of parsed.error.issues)
      delete fields[issue.path.join(".")];
  }
  const about = applyAboutTranslation(english, fields);
  const sources = Object.fromEntries(
    Object.entries(next.sources).filter(([path]) => path in fields),
  );
  const unchanged =
    JSON.stringify(about) === JSON.stringify(current) &&
    JSON.stringify(sources) === JSON.stringify(stored.get(sourcesKey(key)));
  if (unchanged) return;
  await writeSetting(key, about);
  await writeSetting(sourcesKey(key), sources);
}

// ---------------------------------------------------------------------------
// Status and catch-up runs (the "Translate now" button)
// ---------------------------------------------------------------------------

type Job =
  | { kind: "entry"; collection: CollectionKey; id: string; label: string }
  | { kind: "site"; label: string }
  | { kind: "about"; label: string };

export interface TranslationStatus {
  configured: boolean;
  upToDate: number;
  pending: { key: string; label: string; locales: TranslatedLocale[] }[];
}

async function findPending(): Promise<
  { job: Job; locales: TranslatedLocale[] }[]
> {
  const db = await getDb();
  const out: { job: Job; locales: TranslatedLocale[] }[] = [];
  const translations = await db
    .select()
    .from(settings)
    .where(like(settings.key, "tr%"));
  const byKey = new Map(translations.map((r) => [r.key, r.value]));

  for (const collection of collectionKeys) {
    const rows = (await db.select().from(tables[collection])) as Record<
      string,
      unknown
    >[];
    for (const row of rows) {
      if (row.draft === true) continue;
      const id = String(row.id);
      const source = flattenEntry(collection, row);
      const locales = TRANSLATED_LOCALES.filter(
        (l) =>
          !isUpToDate(
            source,
            parseStoredTranslation(
              byKey.get(entryTranslationKey(collection, id, l)),
            ),
          ),
      );
      const label = String(row.title ?? row.role ?? row.slug ?? id);
      if (locales.length)
        out.push({ job: { kind: "entry", collection, id, label }, locales });
    }
  }

  const stored = await readSettings([
    SITE_SETTINGS_KEY,
    aboutPageKey("en"),
    ...TRANSLATED_LOCALES.flatMap((l) => [siteTextKey(l), aboutPageKey(l)]),
  ]);
  const english = englishSiteText(
    resolveSiteSettings(stored.get(SITE_SETTINGS_KEY)),
  );
  const siteSource: Flat = Object.fromEntries(
    Object.entries(english).filter(([, v]) => v.trim()),
  );
  const aboutEnglish = resolveAboutPage(stored.get(aboutPageKey("en")));
  const aboutSource = flattenAbout(aboutEnglish);
  const siteLocales: TranslatedLocale[] = [];
  const aboutLocales: TranslatedLocale[] = [];
  for (const l of TRANSLATED_LOCALES) {
    const siteCurrent = (stored.get(siteTextKey(l)) ?? {}) as Record<
      string,
      unknown
    >;
    const siteExisting: StoredTranslation = {
      fields: Object.fromEntries(
        Object.entries(siteCurrent).filter(
          (e): e is [string, string] =>
            typeof e[1] === "string" && e[1].length > 0,
        ),
      ),
      sources: parseStoredSources(byKey.get(sourcesKey(siteTextKey(l)))),
    };
    if (!isUpToDate(siteSource, siteExisting)) siteLocales.push(l);
    const aboutCurrent = stored.get(aboutPageKey(l));
    const aboutExisting: StoredTranslation = {
      fields: aboutCurrent
        ? flattenAbout(resolveAboutPage(aboutCurrent, aboutEnglish))
        : {},
      sources: parseStoredSources(byKey.get(sourcesKey(aboutPageKey(l)))),
    };
    if (!isUpToDate(aboutSource, aboutExisting)) aboutLocales.push(l);
  }
  if (siteLocales.length)
    out.unshift({
      job: { kind: "site", label: "Home page words" },
      locales: siteLocales,
    });
  if (aboutLocales.length)
    out.unshift({
      job: { kind: "about", label: "About page" },
      locales: aboutLocales,
    });
  return out;
}

export async function getTranslationStatus(): Promise<TranslationStatus> {
  const db = await getDb();
  const pending = await findPending();
  let total = 2; // home page words + About page
  for (const collection of collectionKeys) {
    const rows = (await db
      .select({ id: tables[collection].id })
      .from(tables[collection])) as { id: string }[];
    total += rows.length;
  }
  return {
    configured: await isTranslationConfigured(),
    upToDate: Math.max(0, total - pending.length),
    pending: pending.map((p) => ({
      key:
        p.job.kind === "entry" ? `${p.job.collection}:${p.job.id}` : p.job.kind,
      label: p.job.label,
      locales: p.locales,
    })),
  };
}

export interface RunResult {
  translated: number;
  remaining: number;
  error?: string;
}

/** Works through pending translations until `deadline` (ms since epoch), oldest gaps first. */
export async function translatePending(deadline: number): Promise<RunResult> {
  if (!(await isTranslationConfigured())) {
    return {
      translated: 0,
      remaining: 0,
      error: "no Gemini API key yet (add one in Settings)",
    };
  }
  const pending = await findPending();
  let translated = 0;
  let error: string | undefined;
  for (const { job, locales } of pending) {
    if (Date.now() > deadline) break;
    try {
      if (job.kind === "entry")
        await translateEntry(job.collection, job.id, locales);
      else
        for (const l of locales) {
          if (job.kind === "site") await translateSiteText(l);
          else await translateAboutPage(l);
        }
      translated++;
    } catch (e) {
      error =
        e instanceof TranslationError
          ? e.message
          : "Translation failed unexpectedly";
      if (!(e instanceof TranslationError))
        console.error("Translation failed", e);
      break;
    }
  }
  if (translated > 0 || error) refreshSite();
  return { translated, remaining: pending.length - translated, error };
}

/** For save hooks: never throws, logs instead (the page keeps showing English). */
export async function translateQuietly(
  task: () => Promise<void>,
): Promise<void> {
  const config = await getTranslationConfig();
  if (!config.credentials || !config.auto) return;
  try {
    await task();
  } catch (e) {
    console.warn(
      "Automatic translation skipped:",
      e instanceof Error ? e.message : e,
    );
  } finally {
    // Part of the task may have written (e.g. Portuguese before Spanish failed)
    refreshSite();
  }
}
