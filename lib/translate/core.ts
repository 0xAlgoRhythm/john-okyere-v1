import { createHash } from "node:crypto";
import { z } from "zod";
import type { AboutPage } from "@/lib/content/about-page";
import type { CollectionKey } from "@/lib/content/collections";

/**
 * Pure helpers for automatic translation. Everything is flattened to
 * { path: text } maps, e.g. { "title": "...", "bullets.0": "..." }, so one
 * shape covers entries, the About page and the home page words.
 */

export type Flat = Record<string, string>;

/** What is stored per translated document. */
export const storedTranslationSchema = z.object({
  fields: z.record(z.string(), z.string()),
  /** Fingerprint of the English text each field was translated from. */
  sources: z.record(z.string(), z.string()),
});
export type StoredTranslation = z.infer<typeof storedTranslationSchema>;

export const EMPTY_TRANSLATION: StoredTranslation = { fields: {}, sources: {} };

export function parseStoredTranslation(value: unknown): StoredTranslation {
  const parsed = storedTranslationSchema.safeParse(value);
  return parsed.success ? parsed.data : EMPTY_TRANSLATION;
}

export function fingerprint(text: string): string {
  return createHash("sha256").update(text).digest("base64url").slice(0, 16);
}

/** Fields that are words for people to read; names, links, dates in ISO form and tech lists stay as they are. */
export const TRANSLATABLE: Record<
  CollectionKey,
  { text: string[]; lists: string[]; markdown: string[] }
> = {
  writings: { text: ["title", "summary"], lists: [], markdown: ["body"] },
  works: {
    text: [
      "description",
      "role",
      "timeline",
      "award",
      "overview",
      "problem",
      "whatIBuilt",
      "challenges",
      "outcome",
    ],
    lists: [],
    markdown: ["body"],
  },
  research: { text: ["title", "summary"], lists: [], markdown: ["body"] },
  experiences: {
    text: ["role", "location", "year"],
    lists: ["bullets"],
    markdown: [],
  },
  awards: { text: ["title", "description"], lists: [], markdown: [] },
  highlights: { text: ["title"], lists: [], markdown: [] },
};

function nonEmpty(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

/** The English words of one entry, flattened. Empty fields are left out. */
export function flattenEntry(
  collection: CollectionKey,
  row: Record<string, unknown>,
): Flat {
  const spec = TRANSLATABLE[collection];
  const out: Flat = {};
  for (const key of [...spec.text, ...spec.markdown])
    if (nonEmpty(row[key])) out[key] = row[key];
  for (const key of spec.lists) {
    const list = row[key];
    if (!Array.isArray(list)) continue;
    for (const [i, item] of list.entries()) {
      if (nonEmpty(item)) out[`${key}.${i}`] = item;
    }
  }
  return out;
}

export function isMarkdownPath(
  collection: CollectionKey,
  path: string,
): boolean {
  return TRANSLATABLE[collection].markdown.includes(path);
}

/**
 * Returns a copy of the row with the translated words put in. Lists keep the
 * English item where an item has no translation.
 */
export function applyEntryTranslation<T extends object>(
  collection: CollectionKey,
  row: T,
  fields: Flat,
): T {
  const spec = TRANSLATABLE[collection];
  const out: Record<string, unknown> = { ...(row as Record<string, unknown>) };
  for (const key of [...spec.text, ...spec.markdown])
    if (nonEmpty(fields[key])) out[key] = fields[key];
  for (const key of spec.lists) {
    const list = out[key];
    if (Array.isArray(list))
      out[key] = list.map((item, i) => fields[`${key}.${i}`] ?? item);
  }
  return out as T;
}

/** The English words of the About page, flattened. Photos and school names are not translated. */
export function flattenAbout(about: AboutPage): Flat {
  const out: Flat = {};
  if (nonEmpty(about.headline)) out.headline = about.headline;
  if (nonEmpty(about.intro)) out.intro = about.intro;
  about.story.forEach((c, i) => {
    for (const k of ["period", "title", "text", "caption"] as const)
      if (nonEmpty(c[k])) out[`story.${i}.${k}`] = c[k];
  });
  about.education.forEach((e, i) => {
    for (const k of ["credential", "period", "detail"] as const)
      if (nonEmpty(e[k])) out[`education.${i}.${k}`] = e[k];
  });
  return out;
}

/** The English About page with translated words put in (same chapters, photos and order). */
export function applyAboutTranslation(
  about: AboutPage,
  fields: Flat,
): AboutPage {
  const pick = (path: string, english: string): string =>
    fields[path] ?? english;
  return {
    ...about,
    headline: pick("headline", about.headline),
    intro: pick("intro", about.intro),
    story: about.story.map((c, i) => ({
      ...c,
      period: pick(`story.${i}.period`, c.period),
      title: pick(`story.${i}.title`, c.title),
      text: pick(`story.${i}.text`, c.text),
      caption: pick(`story.${i}.caption`, c.caption),
    })),
    education: about.education.map((e, i) => ({
      ...e,
      credential: pick(`education.${i}.credential`, e.credential),
      period: pick(`education.${i}.period`, e.period),
      detail: pick(`education.${i}.detail`, e.detail),
    })),
  };
}

export interface TranslationPlan {
  /** Fields whose stored translation still matches the English (kept, including hand corrections). */
  keep: Flat;
  /** English fields that are new or changed and need translating. */
  todo: Flat;
}

/** Decides which fields need (re)translating. Fields no longer in the English are dropped. */
export function planTranslation(
  source: Flat,
  existing: StoredTranslation,
): TranslationPlan {
  const keep: Flat = {};
  const todo: Flat = {};
  for (const [path, english] of Object.entries(source)) {
    const stored = existing.fields[path];
    if (stored !== undefined && existing.sources[path] === fingerprint(english))
      keep[path] = stored;
    else todo[path] = english;
  }
  return { keep, todo };
}

/** Builds the record to store after translating `todo`; untranslated fields are simply absent. */
export function mergeTranslation(
  source: Flat,
  plan: TranslationPlan,
  translated: Flat,
): StoredTranslation {
  const fields: Flat = { ...plan.keep };
  for (const [path, text] of Object.entries(translated))
    if (path in plan.todo && nonEmpty(text)) fields[path] = text;
  const sources: Record<string, string> = {};
  for (const path of Object.keys(fields))
    sources[path] = fingerprint(source[path]);
  return { fields, sources };
}

/** True when every English field has a translation. */
export function isComplete(source: Flat, stored: StoredTranslation): boolean {
  return Object.keys(source).every((path) => stored.fields[path] !== undefined);
}

/** True when nothing needs translating (every field present and from the current English). */
export function isUpToDate(source: Flat, stored: StoredTranslation): boolean {
  return Object.keys(planTranslation(source, stored).todo).length === 0;
}

/**
 * AI models sometimes bold words that are plain in the English. When the source
 * has no **markers**, any in the translation are removed (headlines show them raw).
 */
export function matchEmphasis(source: string, translated: string): string {
  if (source.includes("**") || !translated.includes("**")) return translated;
  return translated.replace(/\*\*/g, "");
}

/**
 * The Portuguese or Spanish About page that matches the current English page:
 * English structure, order and photos, with translated wording only where it
 * still translates the current English text (its fingerprint matches). Anything
 * else shows the English until it is translated again.
 */
export function alignAbout(
  english: AboutPage,
  translated: AboutPage | null,
  sources: Record<string, string>,
): AboutPage {
  if (!translated) return english;
  const source = flattenAbout(english);
  const kept: Flat = {};
  for (const [path, text] of Object.entries(flattenAbout(translated))) {
    const en = source[path];
    if (en !== undefined && sources[path] === fingerprint(en))
      kept[path] = text;
  }
  return applyAboutTranslation(english, kept);
}

/**
 * A hand-edited About translation saved from the admin: only the wording, laid
 * over the English structure, plus fingerprints of the English each field
 * translates. Fields left identical to the English are not recorded, so the AI
 * can still translate them later.
 */
export function handEditedAbout(
  english: AboutPage,
  edited: AboutPage,
): { about: AboutPage; sources: Record<string, string> } {
  const source = flattenAbout(english);
  const kept: Flat = {};
  const sources: Record<string, string> = {};
  for (const [path, text] of Object.entries(flattenAbout(edited))) {
    const en = source[path];
    if (en === undefined || text === en) continue;
    kept[path] = text;
    sources[path] = fingerprint(en);
  }
  return { about: applyAboutTranslation(english, kept), sources };
}
