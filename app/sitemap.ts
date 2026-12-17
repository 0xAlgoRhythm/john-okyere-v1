import type { MetadataRoute } from "next"
import { getResearch, getSiteSettings, getWorks, getWritings } from "@/lib/content/queries"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const [siteConfig, allWorks, allWritings, allResearch] = await Promise.all([
		getSiteSettings(),
		getWorks(),
		getWritings(),
		getResearch(),
	])
	const today = new Date().toISOString().split("T")[0]
	const day = (date: string): string => {
		const d = new Date(date)
		return Number.isNaN(d.getTime()) ? today : d.toISOString().split("T")[0]
	}

	const works = allWorks.map((work) => ({
		url: `${siteConfig.url}/work/${work.slug}`,
		lastModified: today,
	}))

	const writings = allWritings.map((writing) => ({
		url: `${siteConfig.url}/writing/${writing.slug}`,
		lastModified: day(writing.date),
	}))

	const researches = allResearch.map((research) => ({
		url: `${siteConfig.url}/research/${research.slug}`,
		lastModified: day(research.date),
	}))

	const routes = ["", "/about", "/work", "/writing", "/research", "/contact"].map((route) => ({
		url: `${siteConfig.url}${route}`,
		lastModified: today,
	}))

	return [...routes, ...works, ...writings, ...researches]
}
