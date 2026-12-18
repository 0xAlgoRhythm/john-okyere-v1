import "server-only";
import { lang } from "next/root-params";
import {
  DEFAULT_LOCALE,
  isLocale,
  type Locale,
  localizePath,
} from "@/lib/i18n/config";
import { type Dictionary, en } from "@/lib/i18n/dictionaries/en";
import { es } from "@/lib/i18n/dictionaries/es";
import { pt } from "@/lib/i18n/dictionaries/pt";

const DICTIONARIES: Record<Locale, Dictionary> = { en, pt, es };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}

/** The language of the page being rendered, read from the [lang] root segment. */
export async function getLocale(): Promise<Locale> {
  const value = await lang();
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

export interface I18n {
  locale: Locale;
  t: Dictionary;
  /** Adds the language prefix to an internal path */
  href: (path: string) => string;
}

/** Language, interface text and a link helper for server components. */
export async function getI18n(): Promise<I18n> {
  const locale = await getLocale();
  return {
    locale,
    t: DICTIONARIES[locale],
    href: (path) => localizePath(locale, path),
  };
}
