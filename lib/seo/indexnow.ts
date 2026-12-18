import { LOCALES, localizePath } from "@/lib/i18n/config";

/**
 * IndexNow tells Bing, Yandex, Seznam, Naver and others that a page changed,
 * so they recrawl it within minutes instead of days. The key is public by
 * design: search engines check it against public/6876e809d86baf9be46ae7dad4f7e337.txt on this site.
 */
export const INDEXNOW_KEY = "6876e809d86baf9be46ae7dad4f7e337";

/** Every language version of the given paths, as absolute URLs. */
export function indexNowUrls(
  siteUrl: string,
  paths: string[],
  translated = true,
): string[] {
  const origin = siteUrl.replace(/\/+$/, "");
  const urls = new Set<string>();
  for (const path of paths) {
    const versions = translated
      ? LOCALES.map((l) => localizePath(l, path))
      : [path];
    for (const p of versions) urls.add(p === "/" ? origin : `${origin}${p}`);
  }
  return [...urls];
}

/**
 * Sends URLs to IndexNow. Only runs on the production deployment, never in
 * previews or local development. Failures are logged and otherwise ignored:
 * search engines still find the pages through the sitemap.
 */
export async function submitToIndexNow(
  siteUrl: string,
  urlList: string[],
): Promise<void> {
  if (process.env.VERCEL_ENV !== "production" || urlList.length === 0) return;
  const origin = siteUrl.replace(/\/+$/, "");
  try {
    const response = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: new URL(origin).host,
        key: INDEXNOW_KEY,
        keyLocation: `${origin}/${INDEXNOW_KEY}.txt`,
        urlList: urlList.slice(0, 10_000),
      }),
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok && response.status !== 202) {
      console.warn(
        `IndexNow answered ${response.status} for ${urlList.length} URLs`,
      );
    }
  } catch (error) {
    console.warn(
      "IndexNow submission failed",
      error instanceof Error ? error.message : error,
    );
  }
}
