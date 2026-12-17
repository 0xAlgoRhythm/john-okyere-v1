import { z } from "zod";
import { siteConfig } from "@/config/site";
import { isSafeUrl } from "@/lib/content/collections";

/** Site-wide settings editable from /admin/settings. config/site.ts supplies the defaults. */

export const SITE_SETTINGS_KEY = "site";

export const LINK_KEYS = [
  "twitter",
  "github",
  "email",
  "linkedin",
  "telegram",
  "discord",
  "cal",
  "resume",
  "blog",
  "projects",
] as const;

export type LinkKey = (typeof LINK_KEYS)[number];

const url = z
  .string()
  .trim()
  .max(2_000)
  .refine(isSafeUrl, "Must be an http(s)/mailto URL or a path starting with /");

export const siteSettingsSchema = z.object({
  name: z.string().trim().min(1).max(100),
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(1_000),
  url: z.url({ protocol: /^https?$/ }).max(200),
  ogImage: url,
  links: z.object(
    Object.fromEntries(LINK_KEYS.map((k) => [k, url])) as Record<
      LinkKey,
      typeof url
    >,
  ),
  about: z.object({
    /** Large hero headline on the home page */
    headline: z.string().trim().min(1).max(160),
    /** Hero photo: an uploaded image URL or a /path */
    portrait: z.union([z.literal(""), url]),
    portraitCaption: z.string().trim().max(120),
    /** Wrap words in **double asterisks** to highlight them */
    bio: z.string().trim().min(1).max(1_500),
    highlightLabel: z.string().trim().max(120),
    highlightQuote: z.string().trim().max(500),
  }),
});

export type SiteSettings = z.infer<typeof siteSettingsSchema>;

export const defaultSiteSettings: SiteSettings = {
  name: siteConfig.name,
  title: siteConfig.title,
  description: siteConfig.description,
  url: siteConfig.url,
  ogImage: siteConfig.ogImage,
  links: { ...siteConfig.links },
  about: {
    headline: "I build AI and on-chain products that people actually use.",
    portrait: "/images/highlights/eth-enugu-1.jpg",
    portraitCaption: "Speaking at ETH Enugu 2025",
    bio: "I design and build **AI-powered** and **on-chain systems** that solve real-world problems, with a focus on performance and scalability.",
    highlightLabel: "Previously at CredAxis",
    highlightQuote:
      "Built and shipped cloud and blockchain solutions across multiple domains.",
  },
};

/** Merges whatever is stored over the defaults, ignoring anything that no longer validates. */
export function resolveSiteSettings(stored: unknown): SiteSettings {
  if (!stored || typeof stored !== "object") return defaultSiteSettings;
  const s = stored as Partial<SiteSettings>;
  const merged = {
    ...defaultSiteSettings,
    ...s,
    links: { ...defaultSiteSettings.links, ...(s.links ?? {}) },
    about: { ...defaultSiteSettings.about, ...(s.about ?? {}) },
  };
  const parsed = siteSettingsSchema.safeParse(merged);
  return parsed.success ? parsed.data : defaultSiteSettings;
}
