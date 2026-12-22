import { FileDownloadIcon, Link01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import type React from "react";
import { readingTime } from "reading-time-estimator";
import { MDX } from "@/components/mdx";
import { Chip, EnglishOnlyNote, Pager } from "@/components/sections/page-parts";
import { JsonLd } from "@/components/seo/json-ld";
import { buttonVariants } from "@/components/ui/button";
import { SubPageNav } from "@/components/ui/sub-page-nav";
import {
  entryLocales,
  getResearch,
  getResearchPaper,
  getSiteSettings,
} from "@/lib/content/queries";
import { fill, formatDate } from "@/lib/i18n/config";
import { getDictionary, getI18n, getLocale } from "@/lib/i18n/server";
import { articleSchema, breadcrumbSchema } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

interface ResearchPageProps {
  params: Promise<{ slug: string }>;
}

/** Pre-builds every published entry; entries added later in /admin render on first visit. */
export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return (await getResearch()).map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: ResearchPageProps): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getLocale();
  const paper = await getResearchPaper(slug, locale);
  if (!paper) return { title: getDictionary(locale).notFound.title };
  return pageMetadata({
    site: await getSiteSettings(locale),
    locale,
    path: `/research/${slug}`,
    title: paper.title,
    description: paper.summary,
    locales: await entryLocales(
      "research",
      (await getResearchPaper(slug)) ?? paper,
    ),
    type: "article",
    image: paper.image,
    publishedTime: paper.date,
    tags: paper.tags ?? undefined,
  });
}

export default async function ResearchDetailPage({
  params,
}: ResearchPageProps): Promise<React.JSX.Element> {
  const { slug } = await params;
  const { t, locale } = await getI18n();
  const [site, all] = await Promise.all([
    getSiteSettings(locale),
    getResearch(locale),
  ]);
  const index = all.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();
  const paper = all[index];
  const prev = index < all.length - 1 ? all[index + 1] : null;
  const next = index > 0 ? all[index - 1] : null;
  const minutes = Math.max(1, Math.round(readingTime(paper.body).minutes));

  return (
    <article className="mx-auto max-w-5xl px-5 py-10 sm:px-8 md:py-16">
      <JsonLd
        data={articleSchema(site, {
          type: "ScholarlyArticle",
          title: paper.title,
          description: paper.summary,
          path: `/research/${slug}`,
          lang: paper.lang,
          date: paper.date,
          image: paper.image,
          tags: paper.tags,
        })}
      />
      <JsonLd
        data={breadcrumbSchema(site, locale, [
          { name: t.nav.home, path: "/" },
          { name: t.research.title, path: "/research" },
          { name: paper.title, path: `/research/${slug}` },
        ])}
      />
      <SubPageNav
        path={[
          { label: t.research.title, href: "/research" },
          { label: paper.title },
        ]}
      />

      <header className="mt-10 max-w-3xl">
        <EnglishOnlyNote
          className="mb-6"
          shownIn={paper.bodyLang ?? paper.lang}
        />
        <p className="text-sm text-muted-foreground">
          <time dateTime={paper.date}>{formatDate(locale, paper.date)}</time> ·{" "}
          {fill(t.writing.readTime, { minutes })}
        </p>
        <h1
          lang={paper.lang}
          className="mt-3 font-display text-display text-foreground text-balance"
        >
          {paper.title}
        </h1>
        {paper.summary && (
          <p
            lang={paper.lang}
            className="mt-6 text-lead text-muted-foreground text-pretty"
          >
            {paper.summary}
          </p>
        )}
        {paper.tags && paper.tags.length > 0 && (
          <ul className="mt-6 flex flex-wrap gap-2">
            {paper.tags.map((tag) => (
              <li key={tag}>
                <Chip>{tag}</Chip>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          {paper.pdf && (
            <a
              href={paper.pdf}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants()}
            >
              <HugeiconsIcon
                icon={FileDownloadIcon}
                size={16}
                strokeWidth={1.8}
                aria-hidden="true"
              />
              {t.research.downloadPdf}
            </a>
          )}
          {paper.scholarUrl && (
            <a
              href={paper.scholarUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "outline" })}
            >
              {t.research.scholar}
            </a>
          )}
          {paper.url && paper.url !== paper.pdf && (
            <a
              href={paper.url}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "outline" })}
            >
              <HugeiconsIcon
                icon={Link01Icon}
                size={16}
                strokeWidth={1.8}
                aria-hidden="true"
              />
              {t.research.publicationPage}
            </a>
          )}
        </div>
      </header>

      {paper.image && (
        <div className="mt-12 overflow-hidden rounded-[1.75rem] border border-border bg-raised">
          <Image
            src={paper.image}
            alt={paper.title}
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
        lang={paper.bodyLang ?? paper.lang}
      >
        <MDX source={paper.body} />
      </div>

      <Pager
        prev={
          prev ? { href: `/research/${prev.slug}`, title: prev.title } : null
        }
        next={
          next ? { href: `/research/${next.slug}`, title: next.title } : null
        }
      />
    </article>
  );
}
