"use client";

import {
  ArrowDown01Icon,
  ArrowUpRight01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import React, { useMemo, useState } from "react";
import { useI18n } from "@/components/i18n/provider";
import {
  SectionContent,
  SectionGrid,
  SectionTitle,
} from "@/components/ui/section-grid";
import { experienceMark } from "@/lib/brands";
import type { Experience as ExperienceEntry } from "@/lib/content/queries";
import { cn } from "@/lib/utils";

type Kind = "roles" | "fellowships" | "internships";
type Filter = "all" | Kind;

/** Groups a role for the filter pills. Interns first, because "Teaching Intern" also matches nothing else. */
function kindOf(role: string): Kind {
  if (/intern/i.test(role)) return "internships";
  if (/scholar|fellow|ambassador|volunteer/i.test(role)) return "fellowships";
  return "roles";
}

/** Sort key from the start of a range like "06/2024 - 08/2024" or "2023 - Present". */
function startKey(range: string): number {
  const start = range.split(/\s+-\s+/)[0] ?? "";
  const match = start.match(/(?:(\d{1,2})\/)?(\d{4})/);
  if (!match) return 0;
  return Number(match[2]) * 100 + Number(match[1] ?? 0);
}

/** A stable colour for companies without a logo, so each monogram still looks like its own brand. */
function hueOf(name: string): number {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return h;
}

function Logo({ company }: { company: string }): React.JSX.Element {
  const mark = experienceMark(company);
  const base =
    "relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border shadow-sm transition-transform duration-300 group-hover/card:scale-105 group-hover/card:-rotate-2";
  if (mark && !mark.wide) {
    return (
      <div className={cn(base, mark.dark ? "bg-neutral-900" : "bg-white")}>
        <Image
          src={mark.src}
          alt=""
          width={mark.width}
          height={mark.height}
          className="max-h-9 w-auto max-w-[2.5rem] object-contain"
        />
      </div>
    );
  }
  const hue = hueOf(company);
  return (
    <div
      className={base}
      style={{
        backgroundColor: `hsl(${hue} 65% 50% / 0.14)`,
        color: `hsl(${hue} 70% 42%)`,
      }}
      aria-hidden="true"
    >
      <span className="font-display text-2xl font-medium">
        {company.trim().charAt(0).toUpperCase()}
      </span>
    </div>
  );
}

interface CardProps {
  entry: ExperienceEntry;
  index: number;
  defaultOpen: boolean;
}

const ExperienceCard = React.memo(function ExperienceCard({
  entry,
  index,
  defaultOpen,
}: CardProps) {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const bullets = useMemo(
    () => [...new Set(entry.bullets ?? [])],
    [entry.bullets],
  );
  const hasBullets = bullets.length > 0;
  const [open, setOpen] = useState(defaultOpen && hasBullets);
  const present = /present/i.test(entry.year);
  const kind = kindOf(entry.role);
  const found = experienceMark(entry.company);
  const wordmark = found?.wide ? found : null;
  const panelId = `exp-${index}`;

  return (
    <motion.li
      layout={!reduce}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: 0.45,
        delay: Math.min(index, 4) * 0.05,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group/card relative flex gap-4"
    >
      <div className="relative z-10 flex flex-col items-center">
        <Logo company={entry.company} />
      </div>
      <div
        className={cn(
          "min-w-0 flex-1 rounded-2xl border bg-card p-4 transition-all duration-300 sm:p-5",
          "hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-[0_12px_32px_-16px_rgb(0_0_0/0.35)]",
          present ? "border-sea/40" : "border-border",
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <button
            type="button"
            disabled={!hasBullets}
            aria-expanded={hasBullets ? open : undefined}
            aria-controls={hasBullets ? panelId : undefined}
            onClick={() => setOpen((v) => !v)}
            className={cn(
              "-m-1 min-w-0 flex-1 rounded-lg p-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring",
              hasBullets ? "cursor-pointer" : "cursor-default",
            )}
          >
            {wordmark && (
              <span className="mb-2 inline-block rounded-md bg-white px-2 py-1">
                <Image
                  src={wordmark.src}
                  alt=""
                  width={wordmark.width}
                  height={wordmark.height}
                  className="h-4 w-auto"
                />
              </span>
            )}
            <h3 className="font-display text-lg font-normal leading-snug tracking-tight text-foreground text-balance">
              {entry.company}
            </h3>
            <p className="mt-0.5 text-sm text-muted-foreground">{entry.role}</p>
          </button>
          <div className="flex shrink-0 items-center gap-1">
            {entry.companyHref && (
              <a
                href={entry.companyHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${entry.company} (opens in a new tab)`}
                className="flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-raised hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <HugeiconsIcon
                  icon={ArrowUpRight01Icon}
                  size={16}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </a>
            )}
            {hasBullets && (
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-label={t.home.experienceFilters.details}
                aria-expanded={open}
                aria-controls={panelId}
                className="flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-raised hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <HugeiconsIcon
                  icon={ArrowDown01Icon}
                  size={16}
                  strokeWidth={2}
                  aria-hidden="true"
                  className={cn(
                    "transition-transform duration-300",
                    open && "rotate-180",
                  )}
                />
              </button>
            )}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full border border-border bg-raised px-2.5 py-1 font-mono tabular-nums text-muted-foreground">
            {entry.year}
          </span>
          {present && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sea/30 bg-sea/10 px-2.5 py-1 text-foreground">
              <span className="relative flex size-1.5" aria-hidden="true">
                <span className="absolute inline-flex size-full rounded-full bg-sea opacity-60 motion-safe:animate-ping" />
                <span className="relative inline-flex size-1.5 rounded-full bg-sea" />
              </span>
              {t.home.experienceFilters.present}
            </span>
          )}
          <span className="rounded-full px-2.5 py-1 text-muted-foreground">
            {t.home.experienceFilters[kind]}
          </span>
        </div>

        <AnimatePresence initial={false}>
          {open && hasBullets && (
            <motion.div
              id={panelId}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.33, 1, 0.68, 1] }}
              className="overflow-hidden"
            >
              <ul className="mt-4 space-y-2.5 border-t border-border pt-4">
                {bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex gap-3 text-sm leading-relaxed text-muted-foreground"
                  >
                    <span
                      className="mt-[0.6em] size-1 shrink-0 rounded-full bg-sea"
                      aria-hidden="true"
                    />
                    {bullet}
                  </li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.li>
  );
});

interface ExperienceProps {
  experiences: ExperienceEntry[];
}

export function Experience({
  experiences: entries,
}: ExperienceProps): React.JSX.Element {
  const { t } = useI18n();
  const [filter, setFilter] = useState<Filter>("all");

  const sorted = useMemo(
    () => [...entries].sort((a, b) => startKey(b.year) - startKey(a.year)),
    [entries],
  );
  const visible = useMemo(
    () =>
      filter === "all"
        ? sorted
        : sorted.filter((e) => kindOf(e.role) === filter),
    [sorted, filter],
  );
  const counts = useMemo(() => {
    const c: Record<Filter, number> = {
      all: sorted.length,
      roles: 0,
      fellowships: 0,
      internships: 0,
    };
    for (const e of sorted) c[kindOf(e.role)]++;
    return c;
  }, [sorted]);

  const filters: Filter[] = ["all", "roles", "fellowships", "internships"];
  const labels = t.home.experienceFilters;

  // Year headings between groups, in the same order as the cards
  let lastYear = 0;
  return (
    <SectionGrid id="about">
      <SectionTitle
        className="lg:sticky lg:top-24 lg:self-start"
        intro={t.home.experienceIntro}
      >
        {t.home.experienceTitle}
      </SectionTitle>
      <SectionContent>
        <div
          role="group"
          aria-label={t.home.experienceTitle}
          className="mb-8 flex flex-wrap gap-2"
        >
          {filters
            .filter((f) => counts[f] > 0)
            .map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  filter === f
                    ? "border-foreground bg-foreground text-background"
                    : "border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground",
                )}
              >
                {labels[f]}{" "}
                <span className="tabular-nums opacity-60">{counts[f]}</span>
              </button>
            ))}
        </div>

        <ol className="relative space-y-4 before:absolute before:bottom-6 before:left-7 before:top-6 before:w-px before:bg-gradient-to-b before:from-sea/60 before:via-border before:to-transparent before:content-['']">
          {visible.map((entry, index) => {
            const year = Math.floor(startKey(entry.year) / 100);
            const heading = year !== lastYear;
            lastYear = year;
            return (
              <React.Fragment
                key={`${entry.year}-${entry.company}-${entry.role}`}
              >
                {heading && (
                  <li
                    aria-hidden="true"
                    className="relative z-10 flex items-center gap-4 pt-4 first:pt-0"
                  >
                    <span className="flex w-14 justify-center">
                      <span className="rounded-full border border-border bg-background px-2.5 py-0.5 font-mono text-xs tabular-nums text-muted-foreground">
                        {year}
                      </span>
                    </span>
                  </li>
                )}
                <ExperienceCard
                  entry={entry}
                  index={index}
                  defaultOpen={index === 0 && filter === "all"}
                />
              </React.Fragment>
            );
          })}
        </ol>
      </SectionContent>
    </SectionGrid>
  );
}
