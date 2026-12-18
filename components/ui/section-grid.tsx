import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type React from "react";
import { Link } from "@/components/i18n/link";
import { cn } from "@/lib/utils";

interface SectionGridProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
}

/** A home-page section: heading column on the left, content on the right (stacked on mobile). */
export function SectionGrid({
  className,
  children,
  id,
}: SectionGridProps): React.JSX.Element {
  return (
    <section
      id={id}
      className={cn(
        "reveal scroll-mt-20 border-t border-border py-16 sm:py-20",
        className,
      )}
    >
      <div className="grid grid-cols-12 gap-x-10 gap-y-8">{children}</div>
    </section>
  );
}

interface SectionTitleProps {
  children: React.ReactNode;
  className?: string;
  action?: React.ReactNode;
  intro?: React.ReactNode;
  /** Full width heading above the content instead of a side column */
  wide?: boolean;
}

export function SectionTitle({
  className,
  children,
  action,
  intro,
  wide,
}: SectionTitleProps): React.JSX.Element {
  return (
    <div className={cn("col-span-12", !wide && "lg:col-span-4", className)}>
      <div
        className={cn(
          "flex flex-col gap-5",
          wide && "sm:flex-row sm:items-end sm:justify-between",
        )}
      >
        <div className="space-y-4">
          <h2 className="font-display text-h2 text-foreground text-balance">
            {children}
          </h2>
          {intro && (
            <p className="max-w-sm text-muted-foreground text-pretty">
              {intro}
            </p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  );
}

interface SectionContentProps {
  children?: React.ReactNode;
  className?: string;
  wide?: boolean;
}

export function SectionContent({
  className,
  children,
  wide,
}: SectionContentProps): React.JSX.Element {
  return (
    <div className={cn("col-span-12", !wide && "lg:col-span-8", className)}>
      {children}
    </div>
  );
}

/** "See all" style link used as a SectionTitle action. */
export function SectionLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-1.5 rounded-full border border-input px-4 py-2 text-sm text-foreground transition-colors hover:border-foreground/50 hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {children}
      <HugeiconsIcon
        icon={ArrowRight01Icon}
        size={16}
        strokeWidth={1.8}
        aria-hidden="true"
        className="transition-transform group-hover:translate-x-0.5"
      />
    </Link>
  );
}
