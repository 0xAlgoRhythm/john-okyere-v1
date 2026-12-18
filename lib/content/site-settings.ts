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

const optionalUrl = z.union([z.literal(""), url]);

export const siteSettingsSchema = z.object({
  name: z.string().trim().min(1).max(100),
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(1_000),
  url: z.url({ protocol: /^https?$/ }).max(200),
  ogImage: url,
  // Any link may be left empty to hide it
  links: z.object(
    Object.fromEntries(LINK_KEYS.map((k) => [k, optionalUrl])) as Record<
      LinkKey,
      typeof optionalUrl
    >,
  ),
  about: z.object({
    /** Large hero headline on the home page */
    headline: z.string().trim().min(1).max(160),
    /** Where you are based, shown under the headline, e.g. "Ghana and Brazil" */
    location: z.string().trim().max(80),
    /** Short status next to the green dot, e.g. "Open to new roles" (empty hides it) */
    availability: z.string().trim().max(80),
    /** "What I do": one area per line, written as "Title | description" */
    services: z.string().trim().max(2_000),
    /** Hero photo: an uploaded image URL or a /path */
    portrait: z.union([z.literal(""), url]),
    portraitCaption: z.string().trim().max(120),
    /** Wrap words in **double asterisks** to highlight them */
    bio: z.string().trim().min(1).max(1_500),
    highlightLabel: z.string().trim().max(120),
    highlightQuote: z.string().trim().max(500),
  }),
  /** Ownership codes from Google Search Console and Bing Webmaster Tools (the content="..." value only) */
  seo: z.object({
    googleVerification: z
      .string()
      .trim()
      .max(200)
      .regex(/^[\w-]*$/, "Paste only the code, not the whole tag"),
    bingVerification: z
      .string()
      .trim()
      .max(200)
      .regex(/^[\w-]*$/, "Paste only the code, not the whole tag"),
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
    location: "Ghana and Brazil",
    availability: "Open to new roles and projects",
    services: [
      "AI products and agents | Assistants, copilots and agents that turn plain language into real actions, from trading on Sui to offline AI access.",
      "Smart contracts and DeFi | Lending, savings and credential protocols on Ethereum, Base, Avalanche and Sui, written in Solidity and Move.",
      "Full-stack web apps | Fast, accessible products with Next.js, TypeScript and Postgres, from first sketch to production.",
      "Cloud, security and ZK | Cloud infrastructure, security reviews and zero-knowledge research for systems that need to be trusted.",
    ].join("\n"),
    portrait: "/images/highlights/eth-enugu-1.jpg",
    portraitCaption: "Speaking at ETH Enugu 2025",
    bio: "I design and build **AI-powered** and **on-chain systems** that solve real-world problems, with a focus on performance and scalability.",
    highlightLabel: "Previously at CredAxis",
    highlightQuote:
      "Built and shipped cloud and blockchain solutions across multiple domains.",
  },
  seo: { googleVerification: "", bingVerification: "" },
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
    seo: { ...defaultSiteSettings.seo, ...(s.seo ?? {}) },
  };
  const parsed = siteSettingsSchema.safeParse(merged);
  return parsed.success ? parsed.data : defaultSiteSettings;
}
