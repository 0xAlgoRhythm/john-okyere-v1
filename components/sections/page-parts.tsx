import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  LanguageSkillIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type React from "react";
import { Link } from "@/components/i18n/link";
import { getI18n } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

/** Title and short intro at the top of a listing page. */
export function PageHeader({
  title,
  intro,
}: {
  title: string;
  intro: string;
}): React.JSX.Element {
  return (
    <header className="mt-10 border-b border-border pb-10">
      <h1
        className="rise font-display text-display text-foreground text-balance"
        style={{ "--i": 0 } as React.CSSProperties}
      >
        {title}
      </h1>
      <p
        className="rise mt-6 max-w-2xl text-lead text-muted-foreground text-pretty"
        style={{ "--i": 1 } as React.CSSProperties}
      >
        {intro}
      </p>
    </header>
  );
}

/** On Portuguese and Spanish pages whose text has no translation yet, says it is shown in English. */
export async function EnglishOnlyNote({
  className,
  shownIn = "en",
}: {
  className?: string;
  /** Language the text is actually shown in. */
  shownIn?: string;
}): Promise<React.JSX.Element | null> {
  const { locale, t } = await getI18n();
  if (locale === "en" || shownIn !== "en") return null;
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2 rounded-full bg-raised px-3.5 py-1.5 text-sm text-muted-foreground",
        className,
      )}
    >
      <HugeiconsIcon
        icon={LanguageSkillIcon}
        size={16}
        strokeWidth={1.8}
        aria-hidden="true"
      />
      {t.englishOnly}
    </p>
  );
}

interface PagerItem {
  href: string;
  title: string;
}

/** Previous / next links at the end of a detail page. */
export async function Pager({
  prev,
  next,
}: {
  prev: PagerItem | null;
  next: PagerItem | null;
}): Promise<React.JSX.Element | null> {
  if (!prev && !next) return null;
  const { t } = await getI18n();
  const cardClass =
    "group flex flex-col gap-1 rounded-2xl border border-border p-5 transition-colors hover:border-foreground/30 hover:bg-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  return (
    <nav
      aria-label={`${t.pager.previous} / ${t.pager.next}`}
      className="mt-20 grid gap-4 border-t border-border pt-10 sm:grid-cols-2"
    >
      {prev ? (
        <Link href={prev.href} className={cardClass}>
          <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
            <HugeiconsIcon
              icon={ArrowLeft01Icon}
              size={16}
              strokeWidth={1.8}
              aria-hidden="true"
            />
            {t.pager.previous}
          </span>
          <span className="text-foreground text-pretty">{prev.title}</span>
        </Link>
      ) : (
        <span className="hidden sm:block" />
      )}
      {next && (
        <Link
          href={next.href}
          className={cn(cardClass, "sm:items-end sm:text-right")}
        >
          <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
            {t.pager.next}
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              size={16}
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </span>
          <span className="text-foreground text-pretty">{next.title}</span>
        </Link>
      )}
    </nav>
  );
}

/** Small rounded label, e.g. a tag or technology. */
export function Chip({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <span className="rounded-full border border-border px-3 py-1 text-xs text-foreground">
      {children}
    </span>
  );
}
