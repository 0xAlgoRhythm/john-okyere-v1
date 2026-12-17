import { type NextRequest, NextResponse } from "next/server"
import {
	DEFAULT_LOCALE,
	isLocale,
	LOCALE_COOKIE,
	localizePath,
	negotiateLocale,
	stripLocale,
} from "@/lib/i18n/config"

/** Search engine and link-preview crawlers: never redirected, so every language version gets indexed. */
const BOT = /bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|lighthouse|headless/i

/**
 * Language routing for the public site.
 * - /pt/... and /es/... are served as they are.
 * - /en/... redirects to the same page without the prefix (English lives at the root).
 * - Any other path is English, unless the visitor picked another language in the
 *   switcher (cookie) or, on a first visit, their browser asks for Portuguese or
 *   Spanish: then they are sent to that version.
 */
export function proxy(request: NextRequest): NextResponse {
	const { pathname } = request.nextUrl

	if (/^\/en(\/|$)/.test(pathname)) {
		const url = request.nextUrl.clone()
		url.pathname = stripLocale(pathname)
		return NextResponse.redirect(url, 308)
	}

	if (/^\/(pt|es)(\/|$)/.test(pathname)) return NextResponse.next()

	const saved = request.cookies.get(LOCALE_COOKIE)?.value
	const isBot = BOT.test(request.headers.get("user-agent") ?? "")
	const preferred = isLocale(saved) ? saved : isBot ? null : negotiateLocale(request.headers.get("accept-language"))

	if (preferred && preferred !== DEFAULT_LOCALE) {
		const url = request.nextUrl.clone()
		url.pathname = localizePath(preferred, pathname)
		const response = NextResponse.redirect(url, 307)
		response.headers.set("Vary", "Accept-Language, Cookie")
		return response
	}

	// English: serve the /en route without showing the prefix
	const url = request.nextUrl.clone()
	url.pathname = pathname === "/" ? `/${DEFAULT_LOCALE}` : `/${DEFAULT_LOCALE}${pathname}`
	const response = NextResponse.rewrite(url)
	response.headers.set("Vary", "Accept-Language, Cookie")
	return response
}

export const config = {
	// Skip the admin, API, Next.js internals and any file with an extension (images, sitemap.xml, robots.txt)
	matcher: ["/((?!api|admin|_next|_vercel|.*\\..*).*)"],
}
