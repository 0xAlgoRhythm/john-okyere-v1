import type { AboutPage } from "@/lib/content/about-page";
import type { CollectionKey } from "@/lib/content/collections";
import {
  applyAboutTranslation,
  type Flat,
  flattenAbout,
  flattenEntry,
  isMarkdownPath,
  matchEmphasis,
} from "@/lib/translate/core";
import { MEMORY } from "@/lib/translate/memory.data";

/**
 * Built-in translations: Portuguese and Spanish wording for English text that
 * is on the site today, matched on the English itself.
 *
 * It works without any API key, and it is safe by construction: a translation
 * is used only while the English text is exactly what it was translated from
 * (ignoring spacing and **emphasis** marks). Edit the English in the admin and
 * the old translation simply stops matching, so the page shows the new English
 * until the AI translator (or you) provides a new translation. Translations
 * saved in the database always win over this memory.
 *
 * The data is in memory.data.ts, built from memory/english.json and
 * memory/translations.json by `pnpm tsx scripts/build-translation-memory.ts`.
 */

export type MemoryLocale = "pt" | "es";

/** Spacing and **emphasis** marks do not change which text it is. */
export function normalizeEnglish(text: string): string {
  return text.replace(/\*\*/g, "").replace(/\s+/g, " ").trim();
}

/** Dates, numbers and the like have no words to translate. */
export function isNeutral(text: string): boolean {
  return !/[A-Za-z]{3,}/.test(text);
}

/** Article bodies shorter than this (a stray "# Title") are the same in every language. */
const BODY_NEUTRAL_LENGTH = 120;

let index: Map<string, { pt: string; es: string }> | undefined;
function table(): Map<string, { pt: string; es: string }> {
  if (!index) {
    index = new Map();
    for (const [en, pt, es] of MEMORY)
      index.set(normalizeEnglish(en), { pt, es });
  }
  return index;
}

/** The built-in translation of one English text, or undefined when there is none. */
export function fromMemory(
  english: string,
  locale: MemoryLocale,
): string | undefined {
  const hit = table().get(normalizeEnglish(english))?.[locale];
  return hit ? matchEmphasis(english, hit) : undefined;
}

/** How many English texts the memory knows (for tests and the admin). */
export function memorySize(): number {
  return table().size;
}

export interface MemoryEntry {
  /** Translated words, in the same shape as a stored translation */
  fields: Flat;
  /** Every text field is translated (the article body may still be English) */
  complete: boolean;
  /** The entry has a long body that is not translated */
  bodyMissing: boolean;
}

/** What the memory can do for one entry in one language. */
export function memoryForEntry(
  collection: CollectionKey,
  row: Record<string, unknown>,
  locale: MemoryLocale,
): MemoryEntry {
  const source = flattenEntry(collection, row);
  const fields: Flat = {};
  let missing = 0;
  let bodyMissing = false;
  for (const [path, text] of Object.entries(source)) {
    const hit =
      fromMemory(text, locale) ??
      (isNeutral(text) ||
      (isMarkdownPath(collection, path) &&
        text.trim().length <= BODY_NEUTRAL_LENGTH)
        ? text
        : undefined);
    if (hit !== undefined) fields[path] = hit;
    else if (isMarkdownPath(collection, path)) bodyMissing = true;
    else missing++;
  }
  return {
    fields,
    complete: missing === 0 && Object.keys(source).length > 0,
    bodyMissing,
  };
}

/**
 * Fills the About page fields that are still the English with the built-in
 * translation, where there is one. Fields already translated are left alone.
 */
export function fillAboutFromMemory(
  english: AboutPage,
  current: AboutPage,
  locale: MemoryLocale,
): AboutPage {
  const source = flattenAbout(english);
  const fields: Flat = {};
  for (const [path, text] of Object.entries(flattenAbout(current))) {
    if (text !== source[path]) continue;
    const hit = fromMemory(text, locale);
    if (hit) fields[path] = hit;
  }
  return Object.keys(fields).length > 0
    ? applyAboutTranslation(current, fields)
    : current;
}
