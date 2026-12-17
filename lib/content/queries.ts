import "server-only";
import { ABOUT_PAGE_KEY, type AboutPage, resolveAboutPage } from "@/lib/content/about-page";
import { asc, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import {
  resolveSiteSettings,
  SITE_SETTINGS_KEY,
  type SiteSettings,
} from "@/lib/content/site-settings";
import { getDb } from "@/lib/db";
import {
  awards,
  experiences,
  highlights,
  research,
  settings,
  works,
  writings,
} from "@/lib/db/schema";

/**
 * Public, read-only queries. Results are cached under CONTENT_TAG and the
 * admin actions invalidate that tag on every save, so the public site is fast
 * and still shows edits immediately. Drafts are never returned here.
 */

export const CONTENT_TAG = "content";

type Public<T> = Omit<T, "createdAt" | "updatedAt" | "draft">;

export type Work = Public<typeof works.$inferSelect>;
export type Writing = Public<typeof writings.$inferSelect>;
export type Research = Public<typeof research.$inferSelect>;
export type Experience = Public<typeof experiences.$inferSelect>;
export type Award = Public<typeof awards.$inferSelect>;
export type Highlight = Public<typeof highlights.$inferSelect>;

function strip<T extends { createdAt: Date; updatedAt: Date; draft: boolean }>(
  rows: T[],
): Public<T>[] {
  return rows
    .filter((r) => !r.draft)
    .map(({ createdAt: _c, updatedAt: _u, draft: _d, ...rest }) => rest);
}

function cached<T>(name: string, fn: () => Promise<T>): () => Promise<T> {
  return unstable_cache(fn, ["content", name], { tags: [CONTENT_TAG] });
}

/** Newest first by the `date` text field (YYYY-MM-DD) */
function byDateDesc<T extends { date: string }>(a: T, b: T): number {
  return new Date(b.date).getTime() - new Date(a.date).getTime();
}

export const getWorks = cached("works", async (): Promise<Work[]> => {
  const db = await getDb();
  return strip(
    await db.select().from(works).orderBy(asc(works.sort), asc(works.title)),
  );
});

export const getWritings = cached("writings", async (): Promise<Writing[]> => {
  const db = await getDb();
  return strip(await db.select().from(writings)).sort(byDateDesc);
});

export const getResearch = cached("research", async (): Promise<Research[]> => {
  const db = await getDb();
  return strip(await db.select().from(research)).sort(byDateDesc);
});

export const getExperiences = cached(
  "experiences",
  async (): Promise<Experience[]> => {
    const db = await getDb();
    return strip(await db.select().from(experiences));
  },
);

export const getAwards = cached("awards", async (): Promise<Award[]> => {
  const db = await getDb();
  return strip(await db.select().from(awards).orderBy(asc(awards.sort)));
});

export const getHighlights = cached(
  "highlights",
  async (): Promise<Highlight[]> => {
    const db = await getDb();
    return strip(
      await db.select().from(highlights).orderBy(asc(highlights.sort)),
    );
  },
);

/** Raw stored settings JSON. Cached as-is so a schema change never serves a stale shape. */
const getStoredSettings = cached("settings-raw", async (): Promise<unknown> => {
  const db = await getDb();
  const [row] = await db
    .select()
    .from(settings)
    .where(eq(settings.key, SITE_SETTINGS_KEY));
  return row?.value ?? null;
});

/** Site settings with defaults filled in for any field not stored yet. */
export async function getSiteSettings(): Promise<SiteSettings> {
  return resolveSiteSettings(await getStoredSettings());
}

export async function getWork(slug: string): Promise<Work | undefined> {
  return (await getWorks()).find((w) => w.slug === slug);
}

export async function getWriting(slug: string): Promise<Writing | undefined> {
  return (await getWritings()).find((w) => w.slug === slug);
}

export async function getResearchPaper(
  slug: string,
): Promise<Research | undefined> {
  return (await getResearch()).find((r) => r.slug === slug);
}

const getStoredAboutPage = cached("about-page-raw", async (): Promise<unknown> => {
  const db = await getDb();
  const [row] = await db
    .select()
    .from(settings)
    .where(eq(settings.key, ABOUT_PAGE_KEY));
  return row?.value ?? null;
});

/** /about page content with defaults filled in. */
export async function getAboutPage(): Promise<AboutPage> {
  return resolveAboutPage(await getStoredAboutPage());
}
