import { getSiteSettings, getWritings } from "@/lib/content/queries";
import { absoluteUrl, siteOrigin } from "@/lib/seo/metadata";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function rfc822(value: string): string | null {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toUTCString();
}

/** RSS feed of the writing section, for feed readers and search engines that discover posts through feeds. */
export async function GET(): Promise<Response> {
  const [site, posts] = await Promise.all([getSiteSettings(), getWritings()]);
  const items = posts
    .slice(0, 50)
    .map((post) => {
      const url = absoluteUrl(site, `/writing/${post.slug}`);
      const date = rfc822(post.date);
      return [
        "<item>",
        `<title>${escapeXml(post.title)}</title>`,
        `<link>${url}</link>`,
        `<guid isPermaLink="true">${url}</guid>`,
        post.summary
          ? `<description>${escapeXml(post.summary)}</description>`
          : "",
        date ? `<pubDate>${date}</pubDate>` : "",
        ...(post.tags ?? []).map(
          (tag) => `<category>${escapeXml(tag)}</category>`,
        ),
        "</item>",
      ].join("");
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${escapeXml(`${site.name}: Writing`)}</title><link>${absoluteUrl(site, "/writing")}</link><description>${escapeXml(site.description)}</description><language>en</language><atom:link href="${absoluteUrl(site, "/feed.xml")}" rel="self" type="application/rss+xml"/><generator>${escapeXml(siteOrigin(site))}</generator>${items}</channel></rss>`;

  return new Response(xml, {
    headers: {
      "content-type": "application/rss+xml; charset=utf-8",
      "cache-control": "public, max-age=0, s-maxage=3600",
    },
  });
}
