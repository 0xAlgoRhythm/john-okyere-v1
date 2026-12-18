import { ArrowUpRight03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { Metadata } from "next";
import type React from "react";
import { Link } from "@/components/i18n/link";
import { PageHeader } from "@/components/sections/page-parts";
import { JsonLd } from "@/components/seo/json-ld";
import { SubPageNav } from "@/components/ui/sub-page-nav";
import { getSiteSettings, getWritings } from "@/lib/content/queries";
import { formatDate } from "@/lib/i18n/config";
import { getDictionary, getI18n, getLocale } from "@/lib/i18n/server";
import { breadcrumbSchema } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = getDictionary(locale);
  return pageMetadata({
    site: await getSiteSettings(locale),
    locale,
    path: "/writing",
    title: t.writing.title,
    description: t.writing.metaDescription,
  });
}

export default async function WritingPage(): Promise<React.JSX.Element> {
  const { t, locale } = await getI18n();
  const [site, posts] = await Promise.all([
    getSiteSettings(locale),
    getWritings(locale),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 md:py-16">
      <JsonLd
        data={breadcrumbSchema(site, locale, [
          { name: t.nav.home, path: "/" },
          { name: t.writing.title, path: "/writing" },
        ])}
      />
      <SubPageNav path={[{ label: t.writing.title }]} />
      <PageHeader title={t.writing.title} intro={t.writing.intro} />

      {posts.length === 0 ? (
        <p className="py-16 text-muted-foreground">{t.writing.empty}</p>
      ) : (
        <ul className="divide-y divide-border">
          {posts.map((post) => (
            <li key={post.slug}>
              <Link
                href={`/writing/${post.slug}`}
                className="group grid gap-2 py-8 focus-visible:outline-none sm:grid-cols-[9rem_1fr_auto] sm:gap-8"
              >
                <time
                  dateTime={post.date}
                  className="text-sm text-muted-foreground tabular-nums sm:pt-1.5"
                >
                  {formatDate(locale, post.date)}
                </time>
                <span lang={post.lang}>
                  <span className="block font-display text-2xl font-light tracking-[-0.02em] text-foreground text-pretty group-hover:text-foreground/80 group-focus-visible:underline">
                    {post.title}
                  </span>
                  {post.summary && (
                    <span className="mt-2 block max-w-2xl text-muted-foreground text-pretty">
                      {post.summary}
                    </span>
                  )}
                </span>
                <HugeiconsIcon
                  icon={ArrowUpRight03Icon}
                  size={18}
                  strokeWidth={1.8}
                  aria-hidden="true"
                  className="hidden text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:text-foreground sm:block sm:mt-2"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
