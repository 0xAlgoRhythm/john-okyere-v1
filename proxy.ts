import {
  type NextFetchEvent,
  type NextRequest,
  NextResponse,
} from "next/server";
import { recordPageView } from "@/lib/activity";
import {
  dayString,
  isPrefetchRequest,
  shouldCountView,
  visitorId,
} from "@/lib/activity/analytics";
import { SESSION_COOKIE } from "@/lib/auth/cookie";
import {
  DEFAULT_LOCALE,
  isLocale,
  LOCALE_COOKIE,
  localizePath,
  negotiateLocale,
  stripLocale,
} from "@/lib/i18n/config";
import { readMaintenance } from "@/lib/maintenance";
import { maintenanceHtml } from "@/lib/maintenance-page";

/** Search engine and link-preview crawlers: never redirected, so every language version gets indexed. */
const BOT =
  /bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|lighthouse|headless/i;

/**
 * Language routing for the public site.
 * - /pt/... and /es/... are served as they are.
 * - /en/... redirects to the same page without the prefix (English lives at the root).
 * - Any other path is English, unless the visitor picked another language in the
 *   switcher (cookie) or, on a first visit, their browser asks for Portuguese or
 *   Spanish: then they are sent to that version.
 * While maintenance mode is on (switched in /admin/settings), every public page
 * answers 503 with a short "back soon" page instead, at its own URL.
 */
export async function proxy(
  request: NextRequest,
  event: NextFetchEvent,
): Promise<NextResponse> {
  const maintenance = await maintenanceResponse(request);
  if (maintenance) return maintenance;

  const response = languageRoute(request);

  // Count real visits in the background. The rules (what is a person, what is
  // a page view, what is a visitor) are in lib/activity/analytics.ts.
  const headers = request.headers;
  const userAgent = headers.get("user-agent") ?? "";
  const path = stripLocale(request.nextUrl.pathname);
  const counted = shouldCountView({
    method: request.method,
    status: response.status,
    userAgent,
    hasSession: request.cookies.has(SESSION_COOKIE),
    secFetchDest: headers.get("sec-fetch-dest"),
    accept: headers.get("accept") ?? "",
    isRsc:
      headers.get("rsc") === "1" || request.nextUrl.searchParams.has("_rsc"),
    isPrefetch: isPrefetchRequest(headers),
    path,
  });
  if (counted) {
    const lang =
      /^\/(pt|es)(\/|$)/.exec(request.nextUrl.pathname)?.[1] ?? DEFAULT_LOCALE;
    const ip =
      headers.get("x-real-ip") ??
      headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      "";
    const visitor = visitorId({
      day: dayString(new Date()),
      ip,
      userAgent,
      salt: process.env.ANALYTICS_SALT,
    });
    event.waitUntil(recordPageView(path, lang, visitor));
  }
  return response;
}

function languageRoute(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;

  if (/^\/en(\/|$)/.test(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = stripLocale(pathname);
    return NextResponse.redirect(url, 308);
  }

  if (/^\/(pt|es)(\/|$)/.test(pathname)) return NextResponse.next();

  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  const isBot = BOT.test(request.headers.get("user-agent") ?? "");
  const preferred = isLocale(saved)
    ? saved
    : isBot
      ? null
      : negotiateLocale(request.headers.get("accept-language"));

  if (preferred && preferred !== DEFAULT_LOCALE) {
    const url = request.nextUrl.clone();
    url.pathname = localizePath(preferred, pathname);
    const response = NextResponse.redirect(url, 307);
    response.headers.set("Vary", "Accept-Language, Cookie");
    return response;
  }

  // English: serve the /en route without showing the prefix
  const url = request.nextUrl.clone();
  url.pathname =
    pathname === "/" ? `/${DEFAULT_LOCALE}` : `/${DEFAULT_LOCALE}${pathname}`;
  const response = NextResponse.rewrite(url);
  response.headers.set("Vary", "Accept-Language, Cookie");
  return response;
}

export const config = {
  // Skip the admin, API, Next.js internals and any file with an extension (images, sitemap.xml, robots.txt)
  matcher: ["/((?!api|admin|_next|_vercel|.*\\..*).*)"],
};

/**
 * 503 + Retry-After tells search engines the outage is temporary, so they keep
 * the pages indexed. Visitors with an admin session cookie see the real site to
 * check it before switching maintenance off (the cookie is not verified here:
 * the site is public anyway, and /admin still checks the session itself).
 */
async function maintenanceResponse(
  request: NextRequest,
): Promise<NextResponse | null> {
  if (request.cookies.has(SESSION_COOKIE)) return null;
  const state = await readMaintenance();
  if (!state?.enabled) return null;
  const prefix = request.nextUrl.pathname.match(/^\/(pt|es)(\/|$)/)?.[1];
  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(prefix)
    ? prefix
    : isLocale(saved)
      ? saved
      : (negotiateLocale(request.headers.get("accept-language")) ??
        DEFAULT_LOCALE);
  return new NextResponse(maintenanceHtml(locale, state), {
    status: 503,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Retry-After": "1800",
      "Cache-Control": "no-store",
    },
  });
}
