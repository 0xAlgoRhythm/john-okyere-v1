import type { MetadataRoute } from "next"
import { getResearch, getSiteSettings, getWorks, getWritings } from "@/lib/content/queries"
import { LOCALES, localizePath } from "@/lib/i18n/config"
import { absoluteUrl, languageAlternates } from "@/lib/seo/metadata"

/** Pages that exist in every language, with how often they change and how important they are. */
const PAGES: { path: string; changeFrequency: "weekly" | "monthly"; priority: number }[] = [
	{ path: "/", changeFrequency: "weekly", priority: 1 },
	{ path: "/about", changeFrequency: "monthly", priority: 0.9 },
	{ path: "/work", changeFrequency: "weekly", priority: 0.9 },
	{ path: "/writing", changeFrequency: "weekly", priority: 0.8 },
	{ path: "/research", changeFrequency: "monthly", priority: 0.7 },
	{ path: "/contact", changeFrequency: "monthly", priority: 0.7 },
]

function day(value: string | null | undefined, fallback: string): string {
	const d = value ? new Date(value) : null
	return d && !Number.isNaN(d.getTime()) ? d.toISOString().split("T")[0] : fallback
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const [site, works, writings, research] = await Promise.all([
		getSiteSettings(),
		getWorks(),
		getWritings(),
		getResearch(),
	])
	const today = new Date().toISOString().split("T")[0]
	const latestPost = writings[0]?.date ?? null
	const latestPaper = research[0]?.date ?? null

	// Every language version of each page, each listing the others (hreflang)
	const pages = PAGES.flatMap((page) =>
		LOCALES.map((locale) => ({
			url: absoluteUrl(site, localizePath(locale, page.path)),
			lastModified:
				page.path === "/writing" ? day(latestPost, today) : page.path === "/research" ? day(latestPaper, today) : today,
			changeFrequency: page.changeFrequency,
			priority: locale === "en" ? page.priority : Math.round(page.priority * 90) / 100,
			alternates: { languages: languageAlternates(site, page.path) },
		})),
	)

	// Articles, papers and project write-ups are in English only, so only the English URL is listed
	const detail = [
		...works.map((w) => ({
			url: absoluteUrl(site, `/work/${w.slug}`),
			lastModified: today,
			changeFrequency: "monthly" as const,
			priority: 0.6,
			images: w.image ? [absoluteUrl(site, w.image)] : undefined,
		})),
		...writings.map((p) => ({
			url: absoluteUrl(site, `/writing/${p.slug}`),
			lastModified: day(p.date, today),
			changeFrequency: "yearly" as const,
			priority: 0.6,
			images: p.image ? [absoluteUrl(site, p.image)] : undefined,
		})),
		...research.map((r) => ({
			url: absoluteUrl(site, `/research/${r.slug}`),
			lastModified: day(r.date, today),
			changeFrequency: "yearly" as const,
			priority: 0.6,
		})),
	]

	return [...pages, ...detail]
}
