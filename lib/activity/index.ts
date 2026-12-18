import "server-only";
import { and, count, desc, eq, gte, lt, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  activity,
  bookings,
  contactMessages,
  pageViews,
} from "@/lib/db/schema";

/**
 * Metrics and the activity log shown on /admin. Writes never break the page
 * they belong to: failures are logged and ignored.
 */

const LOCALES = ["en", "pt", "es"] as const;

function dayString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Counts one public page view (called from the proxy, after the response). */
export async function recordPageView(
  path: string,
  lang: string,
): Promise<void> {
  if (!(LOCALES as readonly string[]).includes(lang)) return;
  try {
    const db = await getDb();
    const day = dayString(new Date());
    await db
      .insert(pageViews)
      .values({ day, path: path.slice(0, 200), lang, count: 1 })
      .onConflictDoUpdate({
        target: [pageViews.day, pageViews.path, pageViews.lang],
        set: { count: sql`${pageViews.count} + 1` },
      });
  } catch (error) {
    console.warn(
      "Page view not recorded:",
      error instanceof Error ? error.message : error,
    );
  }
}

export async function logActivity(
  kind: string,
  summary: string,
): Promise<void> {
  try {
    const db = await getDb();
    await db.insert(activity).values({ kind, summary: summary.slice(0, 300) });
  } catch (error) {
    console.warn(
      "Activity not recorded:",
      error instanceof Error ? error.message : error,
    );
  }
}

export interface Overview {
  views7: number;
  views30: number;
  byLang: { lang: string; views: number }[];
  topPages: { path: string; views: number }[];
  daily: { day: string; views: number }[];
  unread: number;
  messages30: number;
  upcoming: {
    uid: string;
    title: string;
    startAt: Date;
    attendeeName: string;
  }[];
  bookings30: number;
  recent: { id: number; kind: string; summary: string; at: Date }[];
}

export async function getOverview(): Promise<Overview> {
  const db = await getDb();
  const now = new Date();
  const since30 = dayString(new Date(now.getTime() - 29 * 86_400_000));
  const since7 = dayString(new Date(now.getTime() - 6 * 86_400_000));
  const since30Date = new Date(now.getTime() - 30 * 86_400_000);

  const views = await db
    .select({
      day: pageViews.day,
      path: pageViews.path,
      lang: pageViews.lang,
      count: pageViews.count,
    })
    .from(pageViews)
    .where(gte(pageViews.day, since30));

  const sumViews = (rows: typeof views): number =>
    rows.reduce((total, r) => total + r.count, 0);
  const byLangMap = new Map<string, number>();
  const byPathMap = new Map<string, number>();
  const byDayMap = new Map<string, number>();
  for (const row of views) {
    byLangMap.set(row.lang, (byLangMap.get(row.lang) ?? 0) + row.count);
    byPathMap.set(row.path, (byPathMap.get(row.path) ?? 0) + row.count);
    byDayMap.set(row.day, (byDayMap.get(row.day) ?? 0) + row.count);
  }
  const daily: { day: string; views: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const day = dayString(new Date(now.getTime() - i * 86_400_000));
    daily.push({ day, views: byDayMap.get(day) ?? 0 });
  }

  const [unread] = await db
    .select({ n: count() })
    .from(contactMessages)
    .where(eq(contactMessages.read, false));
  const [messages30] = await db
    .select({ n: count() })
    .from(contactMessages)
    .where(gte(contactMessages.createdAt, since30Date));
  const [bookings30] = await db
    .select({ n: count() })
    .from(bookings)
    .where(
      and(gte(bookings.startAt, since30Date), eq(bookings.status, "accepted")),
    );
  const upcoming = await db
    .select({
      uid: bookings.uid,
      title: bookings.title,
      startAt: bookings.startAt,
      attendeeName: bookings.attendeeName,
    })
    .from(bookings)
    .where(and(gte(bookings.startAt, now), eq(bookings.status, "accepted")))
    .orderBy(bookings.startAt)
    .limit(5);
  const recent = await db
    .select({
      id: activity.id,
      kind: activity.kind,
      summary: activity.summary,
      at: activity.at,
    })
    .from(activity)
    .orderBy(desc(activity.at))
    .limit(20);

  return {
    views7: sumViews(views.filter((r) => r.day >= since7)),
    views30: sumViews(views),
    byLang: [...byLangMap]
      .map(([lang, n]) => ({ lang, views: n }))
      .sort((a, b) => b.views - a.views),
    topPages: [...byPathMap]
      .map(([path, n]) => ({ path, views: n }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 8),
    daily,
    unread: unread?.n ?? 0,
    messages30: messages30?.n ?? 0,
    upcoming,
    bookings30: bookings30?.n ?? 0,
    recent,
  };
}

/** Deletes page views older than a year, so the table stays small. */
export async function pruneOldViews(): Promise<void> {
  const db = await getDb();
  await db
    .delete(pageViews)
    .where(
      lt(pageViews.day, dayString(new Date(Date.now() - 365 * 86_400_000))),
    );
}
