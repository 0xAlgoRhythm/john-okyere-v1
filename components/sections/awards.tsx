import { ArrowUpRight03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type React from "react";
import {
  SectionContent,
  SectionGrid,
  SectionTitle,
} from "@/components/ui/section-grid";
import type { Award } from "@/lib/content/queries";
import { getI18n } from "@/lib/i18n/server";

interface AwardsProps {
  awards: Award[];
}

export async function Awards({
  awards,
}: AwardsProps): Promise<React.JSX.Element | null> {
  const sortedAwards = [...awards].sort((a, b) => a.sort - b.sort);

  if (sortedAwards.length === 0) {
    return null;
  }
  const { t } = await getI18n();

  return (
    <SectionGrid>
      <SectionTitle intro={t.home.awardsIntro}>
        {t.home.awardsTitle}
      </SectionTitle>
      <SectionContent>
        <ul className="overflow-hidden rounded-2xl border border-border bg-card divide-y divide-border">
          {sortedAwards.map((award) => {
            const isTop = award.sort === 1;
            const title = (
              <h3 className="text-item-title font-medium text-foreground text-pretty">
                {award.title}
              </h3>
            );
            return (
              <li
                key={`${award.year}-${award.title}`}
                className={`flex flex-col gap-1 p-5 transition-colors hover:bg-raised ${isTop ? "bg-gold/[0.06]" : ""}`}
              >
                <div className="flex items-center gap-2 text-small text-muted-foreground">
                  <span>{award.year}</span>
                  {isTop && (
                    <span className="rounded-full bg-gold px-2 py-0.5 font-semibold text-primary-foreground">
                      {t.home.winner}
                    </span>
                  )}
                </div>
                {award.href ? (
                  <a
                    href={award.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 self-start rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {title}
                    <HugeiconsIcon
                      icon={ArrowUpRight03Icon}
                      size={16}
                      strokeWidth={2}
                      aria-hidden="true"
                      className="shrink-0 text-muted-foreground transition-[color,transform] group-hover:text-gold group-hover:-translate-y-0.5"
                    />
                  </a>
                ) : (
                  title
                )}
                {award.description && (
                  <p className="text-caption font-sans text-muted-foreground">
                    {award.description}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </SectionContent>
    </SectionGrid>
  );
}
