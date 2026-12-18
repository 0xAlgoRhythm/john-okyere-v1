/**
 * Languages the public site is available in. Shared by the proxy, server and
 * client code, so it must stay free of server-only imports.
 *
 * English lives at the root (/work); the others under a prefix (/pt/work).
 */

export const LOCALES = ["en", "pt", "es"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

/** Cookie that remembers a language picked in the switcher (wins over the browser's language). */
export const LOCALE_COOKIE = "NEXT_LOCALE";

/** Per-language details used in <html lang>, hreflang, Open Graph and dates. */
export const LOCALE_INFO: Record<
  Locale,
  {
    name: string;
    short: string;
    htmlLang: string;
    hreflang: string;
    ogLocale: string;
  }
> = {
  en: {
    name: "English",
    short: "EN",
    htmlLang: "en",
    hreflang: "en",
    ogLocale: "en_US",
  },
  pt: {
    name: "Português",
    short: "PT",
    htmlLang: "pt-BR",
    hreflang: "pt-BR",
    ogLocale: "pt_BR",
  },
  es: {
    name: "Español",
    short: "ES",
    htmlLang: "es",
    hreflang: "es",
    ogLocale: "es_ES",
  },
};

export function isLocale(value: unknown): value is Locale {
  return (
    typeof value === "string" && (LOCALES as readonly string[]).includes(value)
  );
}

/** "/work" → "/pt/work" for Portuguese, unchanged for English. Leaves external and admin links alone. */
export function localizePath(locale: Locale, path: string): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  if (/^\/(admin|api)(\/|$)/.test(path)) return path;
  const bare = stripLocale(path);
  if (locale === DEFAULT_LOCALE) return bare;
  return bare === "/" ? `/${locale}` : `/${locale}${bare}`;
}

/** "/pt/work" → "/work"; "/pt" → "/". Paths without a language prefix come back unchanged. */
export function stripLocale(path: string): string {
  const match = /^\/(en|pt|es)(?=\/|$|\?|#)/.exec(path);
  if (!match) return path || "/";
  const rest = path.slice(match[0].length);
  if (!rest) return "/";
  return rest.startsWith("/") ? rest : `/${rest}`;
}

/** The language a path belongs to ("/es/work" → "es", "/work" → "en"). */
export function localeFromPath(path: string): Locale {
  const match = /^\/(pt|es)(?=\/|$)/.exec(path);
  return match ? (match[1] as Locale) : DEFAULT_LOCALE;
}

/**
 * Picks the best supported language from an Accept-Language header,
 * e.g. "pt-BR,pt;q=0.9,en;q=0.8" → "pt". Returns null when nothing matches.
 */
export function negotiateLocale(
  header: string | null | undefined,
): Locale | null {
  if (!header) return null;
  const ranked = header
    .split(",")
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      const quality = q ? Number.parseFloat(q.slice(2)) : 1;
      return {
        lang: tag.trim().toLowerCase().split("-")[0],
        quality: Number.isFinite(quality) ? quality : 0,
        index,
      };
    })
    .filter((entry) => entry.lang && entry.quality > 0)
    // Highest quality first; ties keep the browser's own order
    .sort((a, b) => b.quality - a.quality || a.index - b.index);
  for (const entry of ranked) if (isLocale(entry.lang)) return entry.lang;
  return null;
}

/** Dates written the way each language expects, e.g. "17 Dec 2026" / "17 de dez. de 2026". */
export function formatDate(locale: Locale, value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime()))
    return typeof value === "string" ? value : "";
  return new Intl.DateTimeFormat(LOCALE_INFO[locale].htmlLang, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/** Fills "{name}" style placeholders. */
export function fill(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) =>
    key in values ? String(values[key]) : whole,
  );
}
