"use client";

import { FileDownloadIcon, Link01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type React from "react";
import { Link } from "@/components/i18n/link";
import { useI18n } from "@/components/i18n/provider";
import {
  SectionContent,
  SectionGrid,
  SectionLink,
  SectionTitle,
} from "@/components/ui/section-grid";
import type { Research as ResearchEntry } from "@/lib/content/queries";
import { formatDate } from "@/lib/i18n/config";

interface ResearchProps {
  research: ResearchEntry[];
}

export function Research({
  research,
}: ResearchProps): React.JSX.Element | null {
  const { t, locale } = useI18n();
  const sortedResearch = [...research].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
  const recentResearch = sortedResearch.slice(0, 3);

  if (recentResearch.length === 0) return null;

  return (
    <SectionGrid>
      <SectionTitle
        intro={t.home.researchIntro}
        action={
          <SectionLink href="/research">{t.home.allResearch}</SectionLink>
        }
      >
        {t.home.researchTitle}
      </SectionTitle>
      <SectionContent>
        <ul className="overflow-hidden rounded-2xl border border-border bg-card divide-y divide-border">
          {recentResearch.map((paper) => (
            <li
              key={paper.slug}
              className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 p-5 transition-colors hover:bg-raised"
            >
              <Link
                href={`/research/${paper.slug}`}
                className="group block min-w-0 flex-1 focus-visible:outline-none"
              >
                <div className="mb-1 flex flex-wrap items-center gap-2 text-small text-muted-foreground">
                  <time dateTime={paper.date}>
                    {formatDate(locale, paper.date)}
                  </time>
                  {paper.tags?.slice(0, 2).map((tag: string) => (
                    <span
                      key={tag}
                      className="rounded-full bg-iris/10 px-2 py-0.5 text-iris"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <h3 className="text-item-title font-medium text-foreground text-pretty group-hover:text-gold group-focus-visible:underline">
                  {paper.title}
                </h3>
                <p className="mt-1 text-caption font-sans text-muted-foreground line-clamp-2">
                  {paper.summary}
                </p>
              </Link>
              <div className="flex items-center gap-2">
                {paper.pdf && (
                  <a
                    href={paper.pdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-raised text-muted-foreground transition-colors hover:text-foreground hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    aria-label={t.research.openPdf}
                    title="PDF"
                  >
                    <HugeiconsIcon
                      icon={FileDownloadIcon}
                      size={16}
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </a>
                )}
                {paper.scholarUrl && (
                  <a
                    href={paper.scholarUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-raised text-muted-foreground transition-colors hover:text-foreground hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    aria-label="Google Scholar"
                    title="Google Scholar"
                  >
                    <span className="text-small font-bold">GS</span>
                  </a>
                )}
                {paper.url && paper.url !== paper.pdf && (
                  <a
                    href={paper.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-raised text-muted-foreground transition-colors hover:text-foreground hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    aria-label={t.research.publicationPage}
                    title={t.research.publicationPage}
                  >
                    <HugeiconsIcon
                      icon={Link01Icon}
                      size={16}
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      </SectionContent>
    </SectionGrid>
  );
}
