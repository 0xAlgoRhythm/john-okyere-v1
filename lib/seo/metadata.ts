import type { Metadata } from "next"
import type { SiteSettings } from "@/lib/content/site-settings"
import { DEFAULT_LOCALE, LOCALE_INFO, LOCALES, type Locale, localizePath } from "@/lib/i18n/config"

/** Site URL without a trailing slash, e.g. https://www.johnokyere.xyz */
export function siteOrigin(site: Pick<SiteSettings, "url">): string {
	return site.url.replace(/\/+$/, "")
}

/** Absolute URL for a site path ("/" → origin). */
export function absoluteUrl(site: Pick<SiteSettings, "url">, path: string): string {
	if (/^https?:\/\//.test(path)) return path
	return path === "/" ? siteOrigin(site) : `${siteOrigin(site)}${path.startsWith("/") ? path : `/${path}`}`
}

/** hreflang map for a page that exists in every language: en, pt-BR, es and x-default (English). */
export function languageAlternates(site: Pick<SiteSettings, "url">, path: string): Record<string, string> {
	const out: Record<string, string> = {}
	for (const locale of LOCALES) out[LOCALE_INFO[locale].hreflang] = absoluteUrl(site, localizePath(locale, path))
	out["x-default"] = absoluteUrl(site, localizePath(DEFAULT_LOCALE, path))
	return out
}

interface PageMetadataInput {
	site: SiteSettings
	locale: Locale
	/** Path without the language prefix, e.g. "/work" */
	path: string
	title?: string
	/** Use the title as is, without " - John Okyere" */
	absoluteTitle?: boolean
	description?: string
	/**
	 * false for pages whose main text exists only in English (articles, project write-ups):
	 * every language version then points search engines at the English page.
	 */
	translated?: boolean
	type?: "website" | "article" | "profile"
	image?: string | null
	publishedTime?: string
	tags?: string[]
}

/** Title, description, canonical URL, hreflang links and social cards for one page. */
export function pageMetadata({
	site,
	locale,
	path,
	title,
	absoluteTitle = false,
	description,
	translated = true,
	type = "website",
	image,
	publishedTime,
	tags,
}: PageMetadataInput): Metadata {
	const url = absoluteUrl(site, localizePath(locale, path))
	const canonical = translated ? url : absoluteUrl(site, localizePath(DEFAULT_LOCALE, path))
	const fullTitle = title ? (absoluteTitle ? title : `${title} - ${site.name}`) : `${site.name} | ${site.title}`
	const desc = description || site.description
	const images = [{ url: image ? absoluteUrl(site, image) : absoluteUrl(site, site.ogImage), width: 1200, height: 630, alt: title || site.name }]

	return {
		title: title ? (absoluteTitle ? { absolute: title } : title) : { absolute: fullTitle },
		description: desc,
		alternates: {
			canonical,
			languages: translated ? languageAlternates(site, path) : undefined,
			types: { "application/rss+xml": absoluteUrl(site, "/feed.xml") },
		},
		openGraph: {
			type,
			url,
			siteName: site.name,
			title: fullTitle,
			description: desc,
			locale: LOCALE_INFO[locale].ogLocale,
			alternateLocale: translated
				? LOCALES.filter((l) => l !== locale).map((l) => LOCALE_INFO[l].ogLocale)
				: undefined,
			images,
			...(type === "article" ? { publishedTime, authors: [absoluteUrl(site, "/about")], tags } : {}),
		},
		twitter: {
			card: "summary_large_image",
			title: fullTitle,
			description: desc,
			images: images.map((i) => i.url),
		},
	}
}
