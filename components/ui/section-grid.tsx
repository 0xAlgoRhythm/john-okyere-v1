import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface SectionGridProps {
  children: React.ReactNode;
  className?: string;
}

export function SectionGrid({ className, children }: SectionGridProps) {
  return (
    <section className="flex flex-col">
      <div
          className={cn(
            "grid grid-cols-12 gap-x-8 gap-y-3 sm:gap-y-4",
            className,
          )}
        >
          {children}
      </div>
    </section>
  );
}

interface SectionTitleProps {
  children: React.ReactNode;
  className?: string;
  action?: React.ReactNode;
}

export function SectionTitle({ className, children, action }: SectionTitleProps) {
  return (
    <div className={cn("col-span-12 pt-0", className)}>
      <div className="flex items-end justify-between gap-4 mb-2 pb-2 border-b border-border">
        <h2 className="text-section-title font-title font-semibold text-foreground flex items-center gap-2.5">
          <span className="h-4 w-[3px] rounded-full bg-gold" aria-hidden="true" />
          {children}
        </h2>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  );
}

/** Small "see all" style link used as a SectionTitle action. */
export function SectionLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-1 rounded-md px-2 py-1 text-caption text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {children}
      <HugeiconsIcon
        icon={ArrowRight01Icon}
        size={14}
        strokeWidth={2}
        aria-hidden="true"
        className="transition-transform group-hover:translate-x-0.5"
      />
    </Link>
  );
}

interface SectionContentProps {
  children?: React.ReactNode;
  className?: string;
}

export function SectionContent({ className, children }: SectionContentProps) {
  return (
    <div className={cn("col-span-12 pt-0", className)}>
      {children}
    </div>
  );
}
