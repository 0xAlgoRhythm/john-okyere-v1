import type { SiteSettings } from "@/lib/content/site-settings";
import {
  LOCALE_INFO,
  LOCALES,
  type Locale,
  localizePath,
} from "@/lib/i18n/config";
import { absoluteUrl, siteOrigin } from "@/lib/seo/metadata";

/** schema.org data that tells search engines who the site is about. */

type Json = Record<string, unknown>;

export function personId(site: SiteSettings): string {
  return `${siteOrigin(site)}/#person`;
}

export function personSchema(site: SiteSettings, locale: Locale): Json {
  const sameAs = [
    site.links.github,
    site.links.linkedin,
    site.links.twitter,
    site.links.telegram,
  ].filter((link) => /^https?:\/\//.test(link));
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": personId(site),
    name: site.name,
    url: siteOrigin(site),
    image: absoluteUrl(site, site.about.portrait || site.ogImage),
    jobTitle: site.title,
    description: site.description,
    email: site.links.email.replace(/^mailto:/, "") || undefined,
    sameAs,
    homeLocation: [
      { "@type": "Country", name: "Ghana" },
      { "@type": "Country", name: "Brazil" },
    ],
    knowsAbout: [
      "Software engineering",
      "Artificial intelligence",
      "Blockchain",
      "Smart contracts",
      "Zero-knowledge proofs",
      "Cloud computing",
      "Cybersecurity",
    ],
    inLanguage: LOCALE_INFO[locale].htmlLang,
  };
}

export function websiteSchema(site: SiteSettings, locale: Locale): Json {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteOrigin(site)}/#website`,
    url: absoluteUrl(site, localizePath(locale, "/")),
    name: site.name,
    description: site.description,
    inLanguage: LOCALES.map((l) => LOCALE_INFO[l].htmlLang),
    publisher: { "@id": personId(site) },
  };
}

export function breadcrumbSchema(
  site: SiteSettings,
  locale: Locale,
  trail: { name: string; path: string }[],
): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(site, localizePath(locale, item.path)),
    })),
  };
}

interface ArticleInput {
  type: "BlogPosting" | "ScholarlyArticle" | "CreativeWork";
  title: string;
  description?: string | null;
  path: string;
  date?: string | null;
  image?: string | null;
  tags?: string[] | null;
  /** Language the text is shown in; its URL gets the matching prefix. */
  lang?: Locale;
}

/** An article, paper or project, in the language it is shown in. */
export function articleSchema(site: SiteSettings, input: ArticleInput): Json {
  const lang = input.lang ?? "en";
  const url = absoluteUrl(site, localizePath(lang, input.path));
  const date =
    input.date && !Number.isNaN(new Date(input.date).getTime())
      ? input.date
      : undefined;
  return {
    "@context": "https://schema.org",
    "@type": input.type,
    ...(input.type === "CreativeWork"
      ? { name: input.title }
      : { headline: input.title }),
    description: input.description || undefined,
    url,
    mainEntityOfPage: url,
    inLanguage: LOCALE_INFO[lang].htmlLang,
    datePublished: date,
    image: input.image ? absoluteUrl(site, input.image) : undefined,
    keywords: input.tags?.length ? input.tags.join(", ") : undefined,
    author: {
      "@id": personId(site),
      "@type": "Person",
      name: site.name,
      url: siteOrigin(site),
    },
  };
}

export function profilePageSchema(site: SiteSettings, locale: Locale): Json {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: absoluteUrl(site, localizePath(locale, "/about")),
    inLanguage: LOCALE_INFO[locale].htmlLang,
    mainEntity: { "@id": personId(site) },
  };
}
