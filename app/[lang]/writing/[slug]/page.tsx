import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import type React from "react";
import { readingTime } from "reading-time-estimator";
import { MDX } from "@/components/mdx";
import { Chip, EnglishOnlyNote, Pager } from "@/components/sections/page-parts";
import { JsonLd } from "@/components/seo/json-ld";
import { SubPageNav } from "@/components/ui/sub-page-nav";
import {
  entryLocales,
  getSiteSettings,
  getWriting,
  getWritings,
} from "@/lib/content/queries";
import { fill, formatDate } from "@/lib/i18n/config";
import { getDictionary, getI18n, getLocale } from "@/lib/i18n/server";
import { articleSchema, breadcrumbSchema } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

interface WritingPageProps {
  params: Promise<{ slug: string }>;
}

/** Pre-builds every published entry; entries added later in /admin render on first visit. */
export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return (await getWritings()).map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: WritingPageProps): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getLocale();
  const post = await getWriting(slug, locale);
  if (!post) return { title: getDictionary(locale).notFound.title };
  return pageMetadata({
    site: await getSiteSettings(locale),
    locale,
    path: `/writing/${slug}`,
    title: post.title,
    description: post.summary,
    locales: await entryLocales("writings", (await getWriting(slug)) ?? post),
    type: "article",
    image: post.image,
    publishedTime: post.date,
    tags: post.tags ?? undefined,
  });
}

export default async function WritingDetailPage({
  params,
}: WritingPageProps): Promise<React.JSX.Element> {
  const { slug } = await params;
  const { t, locale } = await getI18n();
  const [site, all] = await Promise.all([
    getSiteSettings(locale),
    getWritings(locale),
  ]);
  const index = all.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();
  const post = all[index];
  // Newest first: "previous" is the older post
  const prev = index < all.length - 1 ? all[index + 1] : null;
  const next = index > 0 ? all[index - 1] : null;
  const minutes = Math.max(1, Math.round(readingTime(post.body).minutes));

  return (
    <article className="mx-auto max-w-5xl px-5 py-10 sm:px-8 md:py-16">
      <JsonLd
        data={articleSchema(site, {
          type: "BlogPosting",
          title: post.title,
          description: post.summary,
          path: `/writing/${slug}`,
          lang: post.lang,
          date: post.date,
          image: post.image,
          tags: post.tags,
        })}
      />
      <JsonLd
        data={breadcrumbSchema(site, locale, [
          { name: t.nav.home, path: "/" },
          { name: t.writing.title, path: "/writing" },
          { name: post.title, path: `/writing/${slug}` },
        ])}
      />
      <SubPageNav
        path={[
          { label: t.writing.title, href: "/writing" },
          { label: post.title },
        ]}
      />

      <header className="mt-10 max-w-3xl">
        <EnglishOnlyNote
          className="mb-6"
          shownIn={post.bodyLang ?? post.lang}
        />
        <p className="text-sm text-muted-foreground">
          <time dateTime={post.date}>{formatDate(locale, post.date)}</time> ·{" "}
          {fill(t.writing.readTime, { minutes })}
        </p>
        <h1
          lang={post.lang}
          className="mt-3 font-display text-display text-foreground text-balance"
        >
          {post.title}
        </h1>
        {post.summary && (
          <p
            lang={post.lang}
            className="mt-6 text-lead text-muted-foreground text-pretty"
          >
            {post.summary}
          </p>
        )}
        {post.tags && post.tags.length > 0 && (
          <ul className="mt-6 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <li key={tag}>
                <Chip>{tag}</Chip>
              </li>
            ))}
          </ul>
        )}
      </header>

      {post.image && (
        <div className="mt-12 overflow-hidden rounded-[1.75rem] border border-border bg-raised">
          <Image
            src={post.image}
            alt={post.title}
            width={1200}
            height={675}
            sizes="(max-width: 1024px) 100vw, 64rem"
            className="h-auto w-full object-cover"
            priority
          />
        </div>
      )}

      <div
        className="prose prose-zinc dark:prose-invert mt-12 max-w-3xl"
        lang={post.bodyLang ?? post.lang}
      >
        <MDX source={post.body} />
      </div>

      <Pager
        prev={
          prev ? { href: `/writing/${prev.slug}`, title: prev.title } : null
        }
        next={
          next ? { href: `/writing/${next.slug}`, title: next.title } : null
        }
      />
    </article>
  );
}
