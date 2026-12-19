import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import {
  isPrefetchRequest,
  pruneTraffic,
  readTraffic,
  resetTraffic,
  shouldCountView,
  trackView,
  type ViewRequest,
  visitorId,
  visitorKey,
} from "@/lib/activity/analytics";
import { createDb, type Db } from "@/lib/db/client";
import { settings } from "@/lib/db/schema";

const CHROME =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

/** A person loading /about in Chrome: the baseline every case below changes one thing in. */
const person: ViewRequest = {
  method: "GET",
  status: 200,
  userAgent: CHROME,
  hasSession: false,
  secFetchDest: "document",
  accept: "text/html,application/xhtml+xml",
  isRsc: false,
  isPrefetch: false,
  path: "/about",
};
const counts = (change: Partial<ViewRequest>): boolean =>
  shouldCountView({ ...person, ...change });

describe("what counts as a view", () => {
  it("counts a person loading a page", () => {
    assert.equal(counts({}), true);
    assert.equal(counts({ path: "/" }), true);
    assert.equal(counts({ path: "/writing/my-first-post" }), true);
  });

  it("counts a click on a link inside the site (Next.js navigation)", () => {
    assert.equal(counts({ secFetchDest: "empty", isRsc: true }), true);
  });

  it("does not count prefetches, even for a real browser", () => {
    assert.equal(counts({ isPrefetch: true }), false);
    assert.equal(
      counts({ secFetchDest: "empty", isRsc: true, isPrefetch: true }),
      false,
    );
  });

  it("does not count background fetches", () => {
    assert.equal(counts({ secFetchDest: "empty", isRsc: false }), false);
    assert.equal(counts({ secFetchDest: "image" }), false);
    assert.equal(counts({ secFetchDest: "iframe" }), false);
  });

  it("does not count crawlers, previews, monitors, scripts or test browsers", () => {
    for (const userAgent of [
      "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
      "Mozilla/5.0 (compatible; bingbot/2.0)",
      "facebookexternalhit/1.1",
      "Mozilla/5.0 Chrome/124 Safari/537.36 Chrome-Lighthouse",
      "Mozilla/5.0 (X11; Linux x86_64) HeadlessChrome/124.0.0.0 Safari/537.36",
      "curl/8.5.0",
      "Wget/1.21",
      "python-requests/2.31",
      "node-fetch/1.0 (+https://github.com/bitinn/node-fetch)",
      "Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.2506",
      "Mozilla/5.0 (compatible; UptimeRobot/2.0)",
      "vercel-screenshot/1.0",
      "",
    ]) {
      assert.equal(counts({ userAgent }), false, userAgent || "(empty)");
    }
  });

  it("does not count the signed-in owner", () => {
    assert.equal(counts({ hasSession: true }), false);
  });

  it("does not count redirects, errors or non-GET requests", () => {
    assert.equal(counts({ status: 307 }), false);
    assert.equal(counts({ status: 308 }), false);
    assert.equal(counts({ status: 404 }), false);
    assert.equal(counts({ status: 503 }), false);
    assert.equal(counts({ method: "POST" }), false);
    assert.equal(counts({ method: "HEAD" }), false);
  });

  it("does not count pages that do not exist", () => {
    assert.equal(counts({ path: "/not-a-page" }), false);
    assert.equal(counts({ path: "/work/Bad Slug" }), false);
    assert.equal(counts({ path: "/admin" }), false);
    assert.equal(counts({ path: "/work/a/b" }), false);
  });

  it("falls back to the Accept header for browsers without Sec-Fetch headers", () => {
    assert.equal(counts({ secFetchDest: null }), true);
    assert.equal(counts({ secFetchDest: null, accept: "*/*" }), false);
    assert.equal(
      counts({ secFetchDest: null, accept: "*/*", isRsc: true }),
      true,
    );
  });
});

describe("prefetch detection", () => {
  const headers = (entries: Record<string, string>) => new Headers(entries);
  it("spots every kind of prefetch", () => {
    assert.equal(isPrefetchRequest(headers({ purpose: "prefetch" })), true);
    assert.equal(
      isPrefetchRequest(headers({ "sec-purpose": "prefetch;prerender" })),
      true,
    );
    assert.equal(
      isPrefetchRequest(headers({ "next-router-prefetch": "1" })),
      true,
    );
    assert.equal(
      isPrefetchRequest(headers({ "next-router-segment-prefetch": "/_tree" })),
      true,
    );
  });
  it("leaves normal requests alone", () => {
    assert.equal(isPrefetchRequest(headers({ accept: "text/html" })), false);
  });
});

describe("anonymous visitor ID", () => {
  const base = { day: "2026-12-18", ip: "203.0.113.7", userAgent: CHROME };
  it("is stable for the same person on the same day", () => {
    assert.equal(visitorId(base), visitorId({ ...base }));
  });
  it("differs by day, address, browser and salt", () => {
    const id = visitorId(base);
    assert.notEqual(id, visitorId({ ...base, day: "2026-12-19" }));
    assert.notEqual(id, visitorId({ ...base, ip: "203.0.113.8" }));
    assert.notEqual(id, visitorId({ ...base, userAgent: `${CHROME} x` }));
    assert.notEqual(id, visitorId({ ...base, salt: "secret" }));
  });
  it("is short, hex and does not contain the IP address", () => {
    const id = visitorId(base);
    assert.match(id, /^[0-9a-f]{16}$/);
    assert.ok(!id.includes("203"));
  });
});

describe("counting in a real database", () => {
  let db: Db;
  let dir: string;
  const NOW = new Date("2026-12-18T12:00:00Z");
  const daysAgo = (n: number): Date => new Date(NOW.getTime() - n * 86_400_000);

  before(async () => {
    dir = mkdtempSync(path.join(tmpdir(), "analytics-test-"));
    db = await createDb(`pglite://${dir}`);
    const { migrate } = await import("drizzle-orm/pglite/migrator");
    // biome-ignore lint/suspicious/noExplicitAny: the migrator is driver-specific; createDb returns the shared type
    await migrate(db as any, { migrationsFolder: "./drizzle" });
  });
  after(async () => {
    // Let go of the embedded database's files before deleting them
    await (
      db as unknown as { $client?: { close(): Promise<void> } }
    ).$client?.close();
    rmSync(dir, {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 100,
    });
  });

  it("counts every view but each visitor once per day", async () => {
    await resetTraffic(db);
    await trackView(db, { path: "/", lang: "en", visitor: "aaaa", now: NOW });
    await trackView(db, {
      path: "/about",
      lang: "en",
      visitor: "aaaa",
      now: NOW,
    });
    await trackView(db, { path: "/", lang: "en", visitor: "aaaa", now: NOW });
    await trackView(db, { path: "/", lang: "pt", visitor: "bbbb", now: NOW });
    const t = await readTraffic(db, NOW);
    assert.equal(t.views7, 4);
    assert.equal(t.views30, 4);
    assert.equal(t.visitors7, 2);
    assert.equal(t.visitors30, 2);
    assert.deepEqual(t.byLang, [
      { lang: "en", views: 3 },
      { lang: "pt", views: 1 },
    ]);
    assert.deepEqual(t.topPages[0], { path: "/", views: 3 });
    const today = t.daily.at(-1);
    assert.deepEqual(today, { day: "2026-12-18", views: 4, visitors: 2 });
  });

  it("counts the same person again on a new day", async () => {
    await resetTraffic(db);
    await trackView(db, {
      path: "/",
      lang: "en",
      visitor: "aaaa",
      now: daysAgo(1),
    });
    await trackView(db, { path: "/", lang: "en", visitor: "aaaa", now: NOW });
    const t = await readTraffic(db, NOW);
    assert.equal(t.views7, 2);
    assert.equal(t.visitors7, 2);
  });

  it("does not lose visitors when many arrive at the same moment", async () => {
    await resetTraffic(db);
    await Promise.all(
      Array.from({ length: 40 }, (_, i) =>
        trackView(db, {
          path: "/",
          lang: "en",
          visitor: `v${i % 25}`,
          now: NOW,
        }),
      ),
    );
    const t = await readTraffic(db, NOW);
    assert.equal(t.views7, 40);
    assert.equal(t.visitors7, 25);
  });

  it("separates the 7-day and 30-day windows and ignores older days", async () => {
    await resetTraffic(db);
    await trackView(db, { path: "/", lang: "en", visitor: "d0", now: NOW });
    await trackView(db, {
      path: "/",
      lang: "en",
      visitor: "d6",
      now: daysAgo(6),
    });
    await trackView(db, {
      path: "/",
      lang: "en",
      visitor: "d7",
      now: daysAgo(7),
    });
    await trackView(db, {
      path: "/",
      lang: "en",
      visitor: "d29",
      now: daysAgo(29),
    });
    await trackView(db, {
      path: "/",
      lang: "en",
      visitor: "d30",
      now: daysAgo(30),
    });
    const t = await readTraffic(db, NOW);
    assert.equal(t.views7, 2, "today and 6 days ago");
    assert.equal(t.views30, 4, "30 days ago is outside the window");
    assert.equal(t.visitors7, 2);
    assert.equal(t.visitors30, 4);
    assert.equal(t.daily.length, 30);
  });

  it("views without a visitor ID still count as views", async () => {
    await resetTraffic(db);
    await trackView(db, { path: "/", lang: "en", now: NOW });
    const t = await readTraffic(db, NOW);
    assert.equal(t.views7, 1);
    assert.equal(t.visitors7, 0);
  });

  it("ignores unknown languages", async () => {
    await resetTraffic(db);
    await trackView(db, { path: "/", lang: "xx", visitor: "aaaa", now: NOW });
    const t = await readTraffic(db, NOW);
    assert.equal(t.views30, 0);
    assert.equal(t.visitors30, 0);
  });

  it("prunes old visitor IDs and views but keeps recent ones", async () => {
    await resetTraffic(db);
    await trackView(db, {
      path: "/",
      lang: "en",
      visitor: "old",
      now: daysAgo(50),
    });
    await trackView(db, { path: "/", lang: "en", visitor: "new", now: NOW });
    await pruneTraffic(db, NOW);
    const keys = (await db.select({ key: settings.key }).from(settings)).map(
      (r) => r.key,
    );
    assert.ok(keys.includes(visitorKey("2026-12-18")));
    assert.ok(!keys.includes(visitorKey("2026-10-29")));
  });

  it("reset erases everything and leaves other settings alone", async () => {
    await db
      .insert(settings)
      .values({ key: "site", value: { a: 1 } })
      .onConflictDoNothing();
    await trackView(db, { path: "/", lang: "en", visitor: "aaaa", now: NOW });
    await resetTraffic(db);
    const t = await readTraffic(db, NOW);
    assert.equal(t.views30 + t.visitors30, 0);
    const keys = (await db.select({ key: settings.key }).from(settings)).map(
      (r) => r.key,
    );
    assert.ok(keys.includes("site"));
    assert.ok(!keys.some((k) => k.startsWith("uv:")));
  });
});
