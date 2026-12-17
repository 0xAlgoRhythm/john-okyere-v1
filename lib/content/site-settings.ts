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
});

export type SiteSettings = z.infer<typeof siteSettingsSchema>;

export const defaultSiteSettings: SiteSettings = {
  name: siteConfig.name,
  title: siteConfig.title,
  description: siteConfig.description,
  url: siteConfig.url,
  ogImage: siteConfig.ogImage,
  links: { ...siteConfig.links },
};

/** Merges whatever is stored over the defaults, ignoring anything that no longer validates. */
export function resolveSiteSettings(stored: unknown): SiteSettings {
  if (!stored || typeof stored !== "object") return defaultSiteSettings;
  const s = stored as Partial<SiteSettings>;
  const merged = {
    ...defaultSiteSettings,
    ...s,
    links: { ...defaultSiteSettings.links, ...(s.links ?? {}) },
  };
  const parsed = siteSettingsSchema.safeParse(merged);
  return parsed.success ? parsed.data : defaultSiteSettings;
}
