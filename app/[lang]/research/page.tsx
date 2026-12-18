import { FileDownloadIcon, Link01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { Metadata } from "next";
import type React from "react";
import { Link } from "@/components/i18n/link";
import { PageHeader } from "@/components/sections/page-parts";
import { JsonLd } from "@/components/seo/json-ld";
import { buttonVariants } from "@/components/ui/button";
import { SubPageNav } from "@/components/ui/sub-page-nav";
import { getResearch, getSiteSettings } from "@/lib/content/queries";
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
    path: "/research",
    title: t.research.title,
    description: t.research.metaDescription,
  });
}

export default async function ResearchPage(): Promise<React.JSX.Element> {
  const { t, locale } = await getI18n();
  const [site, papers] = await Promise.all([
    getSiteSettings(locale),
    getResearch(locale),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 md:py-16">
      <JsonLd
        data={breadcrumbSchema(site, locale, [
          { name: t.nav.home, path: "/" },
          { name: t.research.title, path: "/research" },
        ])}
      />
      <SubPageNav path={[{ label: t.research.title }]} />
      <PageHeader title={t.research.title} intro={t.research.intro} />

      {papers.length === 0 ? (
        <p className="py-16 text-muted-foreground">{t.research.empty}</p>
      ) : (
        <ul className="divide-y divide-border">
          {papers.map((paper) => (
            <li
              key={paper.slug}
              className="grid gap-4 py-8 sm:grid-cols-[9rem_1fr] sm:gap-8"
            >
              <time
                dateTime={paper.date}
                className="text-sm text-muted-foreground tabular-nums sm:pt-1.5"
              >
                {formatDate(locale, paper.date)}
              </time>
              <div>
                <h2
                  lang={paper.lang}
                  className="font-display text-2xl font-light tracking-[-0.02em] text-foreground text-pretty"
                >
                  <Link
                    href={`/research/${paper.slug}`}
                    className="hover:text-foreground/80"
                  >
                    {paper.title}
                  </Link>
                </h2>
                {paper.summary && (
                  <p
                    lang={paper.lang}
                    className="mt-2 max-w-2xl text-muted-foreground text-pretty line-clamp-3"
                  >
                    {paper.summary}
                  </p>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    href={`/research/${paper.slug}`}
                    className={buttonVariants({ size: "sm" })}
                  >
                    {t.research.details}
                  </Link>
                  {paper.pdf && (
                    <a
                      href={paper.pdf}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                      })}
                    >
                      <HugeiconsIcon
                        icon={FileDownloadIcon}
                        size={16}
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                      PDF
                    </a>
                  )}
                  {paper.scholarUrl && (
                    <a
                      href={paper.scholarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonVariants({
                        variant: "ghost",
                        size: "sm",
                      })}
                    >
                      {t.research.scholar}
                    </a>
                  )}
                  {paper.url && paper.url !== paper.pdf && (
                    <a
                      href={paper.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonVariants({
                        variant: "ghost",
                        size: "sm",
                      })}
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
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
