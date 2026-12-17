import type { MetadataRoute } from "next"
import { getSiteSettings } from "@/lib/content/queries"

export default async function robots(): Promise<MetadataRoute.Robots> {
	const siteConfig = await getSiteSettings()
	return {
		rules: {
			userAgent: "*",
			allow: "/",
			disallow: ["/admin", "/api"],
		},
		sitemap: `${siteConfig.url}/sitemap.xml`,
	}
}
