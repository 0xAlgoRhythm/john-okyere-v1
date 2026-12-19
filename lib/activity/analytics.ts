import { createHash } from "node:crypto";
import { and, gte, like, lt, sql } from "drizzle-orm";
import type { Db } from "@/lib/db/client";
import { pageViews, settings } from "@/lib/db/schema";

/**
 * Visit counting, kept free of "server-only" and of the app's database
 * singleton so it can be tested against a real embedded database.
 *
 * What counts as a view: a real person opening a public page in a browser,
 * either by loading it or by following a link on the site. What does not:
 * crawlers, link previews, monitors and scripts (curl, the post-deploy smoke
 * test), prefetches, background requests, and the owner while signed in.
 *
 * What counts as a visitor: one anonymous ID per person per day. The ID is a
 * hash of the day, IP address and browser; the IP itself is never stored and
 * the ID changes every day, so nobody can be followed from one day to the next.
 */

export const LOCALES = ["en", "pt", "es"] as const;

/** Public pages that exist; other paths (typos, old links) end in a 404 and are not counted as views */
export const COUNTED_PATH =
  /^\/(?:|about|work|writing|research|contact|(?:work|writing|research)\/[a-z0-9-]+)$/;

/** User agents that are not a person: crawlers, previewers, monitors, HTTP libraries and test browsers */
const AUTOMATED =
  /bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|lighthouse|pagespeed|gtmetrix|headless|phantom|selenium|puppeteer|playwright|curl|wget|python|httpclient|http-client|okhttp|axios|node-fetch|undici|powershell|java\/|libwww|go-http|monitor|uptime|pingdom|scanner|validator|checker|vercel/i;

export interface ViewRequest {
  method: string;
  /** Status of the response the visitor got */
  status: number;
  userAgent: string;
  /** The request carries an admin session cookie */
  hasSession: boolean;
  /** Sec-Fetch-Dest header: "document" for a page load, "empty" for fetch() and Next.js navigations */
  secFetchDest: string | null;
  accept: string;
  /** A Next.js client-side navigation (RSC payload request) */
  isRsc: boolean;
  /** Any kind of prefetch or prerender */
  isPrefetch: boolean;
  /** Path without the language prefix */
  path: string;
}

export function isPrefetchRequest(headers: {
  get(name: string): string | null;
  has(name: string): boolean;
}): boolean {
  return (
    headers.get("purpose") === "prefetch" ||
    (headers.get("sec-purpose") ?? "").includes("prefetch") ||
    headers.has("next-router-prefetch") ||
    headers.has("next-router-segment-prefetch")
  );
}

/** True when this request is one person looking at one page. */
export function shouldCountView(r: ViewRequest): boolean {
  if (r.method !== "GET" || r.status !== 200) return false;
  if (r.hasSession || r.isPrefetch) return false;
  // Every real browser says "Mozilla/"; scripts and monitors usually do not
  if (!r.userAgent.includes("Mozilla/") || AUTOMATED.test(r.userAgent))
    return false;
  if (!COUNTED_PATH.test(r.path)) return false;
  // A page load, or a click on a link inside the site; never a background fetch
  if (r.secFetchDest) return r.secFetchDest === "document" || r.isRsc;
  // Older browsers send no Sec-Fetch headers: fall back to what they ask for
  return r.isRsc || r.accept.includes("text/html");
}

export function dayString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Anonymous, per-day visitor ID. Not reversible without the IP, and different on every day. */
export function visitorId(input: {
  day: string;
  ip: string;
  userAgent: string;
  salt?: string;
}): string {
  return createHash("sha256")
    .update(`${input.day}|${input.ip}|${input.userAgent}|${input.salt ?? ""}`)
    .digest("hex")
    .slice(0, 16);
}

const VISITOR_KEY = "uv:";
/** A single day never stores more than this many IDs, so a flood of requests cannot grow the table */
const MAX_VISITORS_PER_DAY = 20_000;

export function visitorKey(day: string): string {
  return `${VISITOR_KEY}${day}`;
}

/** Records one view and, once per day per person, one visitor. Never throws into the page. */
export async function trackView(
  db: Db,
  input: { path: string; lang: string; visitor?: string; now?: Date },
): Promise<void> {
  if (!(LOCALES as readonly string[]).includes(input.lang)) return;
  const day = dayString(input.now ?? new Date());
  await db
    .insert(pageViews)
    .values({ day, path: input.path.slice(0, 200), lang: input.lang, count: 1 })
    .onConflictDoUpdate({
      target: [pageViews.day, pageViews.path, pageViews.lang],
      set: { count: sql`${pageViews.count} + 1` },
    });
  if (!input.visitor) return;
  // One atomic statement: append the ID unless it is already there (or the day is full)
  const ids = JSON.stringify([input.visitor]);
  await db.execute(sql`
    INSERT INTO settings (key, value, updated_at)
    VALUES (${visitorKey(day)}, ${ids}::jsonb, now())
    ON CONFLICT (key) DO UPDATE SET
      value = CASE
        WHEN settings.value @> ${ids}::jsonb THEN settings.value
        WHEN jsonb_array_length(settings.value) >= ${MAX_VISITORS_PER_DAY} THEN settings.value
        ELSE settings.value || ${ids}::jsonb
      END,
      updated_at = now()
  `);
}

export interface Traffic {
  views7: number;
  views30: number;
  visitors7: number;
  visitors30: number;
  byLang: { lang: string; views: number }[];
  topPages: { path: string; views: number }[];
  daily: { day: string; views: number; visitors: number }[];
}

/** Reads the last 30 days (UTC days, today included). */
export async function readTraffic(
  db: Db,
  now: Date = new Date(),
): Promise<Traffic> {
  const since30 = dayString(new Date(now.getTime() - 29 * 86_400_000));
  const since7 = dayString(new Date(now.getTime() - 6 * 86_400_000));

  const views = await db
    .select({
      day: pageViews.day,
      path: pageViews.path,
      lang: pageViews.lang,
      count: pageViews.count,
    })
    .from(pageViews)
    .where(gte(pageViews.day, since30));

  const uniques = await db
    .select({
      key: settings.key,
      n: sql<number>`jsonb_array_length(${settings.value})`,
    })
    .from(settings)
    .where(
      and(
        like(settings.key, `${VISITOR_KEY}%`),
        gte(settings.key, visitorKey(since30)),
        sql`jsonb_typeof(${settings.value}) = 'array'`,
      ),
    );

  const byLang = new Map<string, number>();
  const byPath = new Map<string, number>();
  const viewsByDay = new Map<string, number>();
  for (const row of views) {
    byLang.set(row.lang, (byLang.get(row.lang) ?? 0) + row.count);
    byPath.set(row.path, (byPath.get(row.path) ?? 0) + row.count);
    viewsByDay.set(row.day, (viewsByDay.get(row.day) ?? 0) + row.count);
  }
  const visitorsByDay = new Map<string, number>();
  for (const row of uniques) {
    visitorsByDay.set(row.key.slice(VISITOR_KEY.length), Number(row.n));
  }

  const daily: Traffic["daily"] = [];
  for (let i = 29; i >= 0; i--) {
    const day = dayString(new Date(now.getTime() - i * 86_400_000));
    daily.push({
      day,
      views: viewsByDay.get(day) ?? 0,
      visitors: visitorsByDay.get(day) ?? 0,
    });
  }
  const sum = (rows: typeof daily, key: "views" | "visitors"): number =>
    rows.reduce((total, d) => total + d[key], 0);
  const last7 = daily.filter((d) => d.day >= since7);

  return {
    views7: sum(last7, "views"),
    views30: sum(daily, "views"),
    visitors7: sum(last7, "visitors"),
    visitors30: sum(daily, "visitors"),
    byLang: [...byLang]
      .map(([lang, n]) => ({ lang, views: n }))
      .sort((a, b) => b.views - a.views),
    topPages: [...byPath]
      .map(([path, n]) => ({ path, views: n }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 8),
    daily,
  };
}

/** Drops views older than a year and visitor IDs older than 35 days, so the tables stay small. */
export async function pruneTraffic(
  db: Db,
  now: Date = new Date(),
): Promise<void> {
  await db
    .delete(pageViews)
    .where(
      lt(pageViews.day, dayString(new Date(now.getTime() - 365 * 86_400_000))),
    );
  await db
    .delete(settings)
    .where(
      and(
        like(settings.key, `${VISITOR_KEY}%`),
        lt(
          settings.key,
          visitorKey(dayString(new Date(now.getTime() - 35 * 86_400_000))),
        ),
      ),
    );
}

/** Erases every view and visitor count (the owner's "start counting from zero" button). */
export async function resetTraffic(db: Db): Promise<void> {
  await db.delete(pageViews);
  await db.delete(settings).where(like(settings.key, `${VISITOR_KEY}%`));
}
