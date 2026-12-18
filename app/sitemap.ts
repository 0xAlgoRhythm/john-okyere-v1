import type { MetadataRoute } from "next";
import {
  entryLocales,
  getResearch,
  getSiteSettings,
  getWorks,
  getWritings,
} from "@/lib/content/queries";
import { LOCALES, localizePath } from "@/lib/i18n/config";
import { absoluteUrl, languageAlternates } from "@/lib/seo/metadata";

/** Pages that exist in every language, with how often they change and how important they are. */
const PAGES: {
  path: string;
  changeFrequency: "weekly" | "monthly";
  priority: number;
}[] = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/about", changeFrequency: "monthly", priority: 0.9 },
  { path: "/work", changeFrequency: "weekly", priority: 0.9 },
  { path: "/writing", changeFrequency: "weekly", priority: 0.8 },
  { path: "/research", changeFrequency: "monthly", priority: 0.7 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.7 },
];

function day(value: string | null | undefined, fallback: string): string {
  const d = value ? new Date(value) : null;
  return d && !Number.isNaN(d.getTime())
    ? d.toISOString().split("T")[0]
    : fallback;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [site, works, writings, research] = await Promise.all([
    getSiteSettings(),
    getWorks(),
    getWritings(),
    getResearch(),
  ]);
  const today = new Date().toISOString().split("T")[0];
  const latestPost = writings[0]?.date ?? null;
  const latestPaper = research[0]?.date ?? null;

  // Every language version of each page, each listing the others (hreflang)
  const pages = PAGES.flatMap((page) =>
    LOCALES.map((locale) => ({
      url: absoluteUrl(site, localizePath(locale, page.path)),
      lastModified:
        page.path === "/writing"
          ? day(latestPost, today)
          : page.path === "/research"
            ? day(latestPaper, today)
            : today,
      changeFrequency: page.changeFrequency,
      priority:
        locale === "en" ? page.priority : Math.round(page.priority * 90) / 100,
      alternates: { languages: languageAlternates(site, page.path) },
    })),
  );

  // Articles, papers and projects: one URL per language they are fully translated into
  type Entry = {
    id: string;
    slug: string;
    image?: string | null;
    date?: string | null;
  };
  async function entryUrls(
    collection: "works" | "writings" | "research",
    base: string,
    entries: Entry[],
    changeFrequency: "monthly" | "yearly",
  ): Promise<MetadataRoute.Sitemap> {
    const out: MetadataRoute.Sitemap = [];
    for (const entry of entries) {
      const path = `${base}/${entry.slug}`;
      const locales = await entryLocales(collection, entry);
      for (const locale of locales) {
        out.push({
          url: absoluteUrl(site, localizePath(locale, path)),
          lastModified: day(entry.date, today),
          changeFrequency,
          priority: locale === "en" ? 0.6 : 0.5,
          images: entry.image ? [absoluteUrl(site, entry.image)] : undefined,
          alternates:
            locales.length > 1
              ? { languages: languageAlternates(site, path, locales) }
              : undefined,
        });
      }
    }
    return out;
  }
  const detail = [
    ...(await entryUrls("works", "/work", works, "monthly")),
    ...(await entryUrls("writings", "/writing", writings, "yearly")),
    ...(await entryUrls("research", "/research", research, "yearly")),
  ];

  return [...pages, ...detail];
}
