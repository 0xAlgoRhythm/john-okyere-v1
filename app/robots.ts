import type { MetadataRoute } from "next";
import { getSiteSettings } from "@/lib/content/queries";
import { absoluteUrl, siteOrigin } from "@/lib/seo/metadata";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const site = await getSiteSettings();
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api"] },
    sitemap: absoluteUrl(site, "/sitemap.xml"),
    host: siteOrigin(site),
  };
}
