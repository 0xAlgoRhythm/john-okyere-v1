import "server-only";
import { and, count, desc, eq, gte } from "drizzle-orm";
import {
  pruneTraffic,
  readTraffic,
  resetTraffic,
  type Traffic,
  trackView,
} from "@/lib/activity/analytics";
import { getDb } from "@/lib/db";
import { activity, bookings, contactMessages } from "@/lib/db/schema";

/**
 * Metrics and the activity log shown on /admin. Writes never break the page
 * they belong to: failures are logged and ignored. The counting rules live in
 * ./analytics.ts.
 */

/** Counts one public page view and, once per day, one visitor (called from the proxy, after the response). */
export async function recordPageView(
  path: string,
  lang: string,
  visitor?: string,
): Promise<void> {
  try {
    await trackView(await getDb(), { path, lang, visitor });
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

export interface Overview extends Traffic {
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
  const since30Date = new Date(now.getTime() - 30 * 86_400_000);

  const traffic = await readTraffic(db, now);
  // Housekeeping on the admin's own page load: cheap, and keeps the tables small
  void pruneTraffic(db, now).catch(() => undefined);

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
    ...traffic,
    unread: unread?.n ?? 0,
    messages30: messages30?.n ?? 0,
    upcoming,
    bookings30: bookings30?.n ?? 0,
    recent,
  };
}

/** Erases all view and visitor counts. */
export async function resetAnalytics(): Promise<void> {
  await resetTraffic(await getDb());
}
