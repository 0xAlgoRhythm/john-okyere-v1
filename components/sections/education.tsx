import type React from "react";
import { OrgLogo } from "@/components/ui/org-logo";
import type { EducationItem } from "@/lib/content/about-page";
import { cn } from "@/lib/utils";

interface EducationProps {
  title: string;
  items: readonly EducationItem[];
}

/**
 * About page: degrees, licences, certifications and programmes as a grid of
 * cards with the school's or organisation's logo. The first entry (usually the
 * main degree) is shown wider. Content comes from the admin About page.
 */
export function Education({ title, items }: EducationProps): React.JSX.Element {
  return (
    <section
      aria-labelledby="edu-title"
      className="reveal mt-28 grid gap-10 border-t border-border pt-16 lg:grid-cols-12"
    >
      <div className="lg:col-span-4">
        <h2
          id="edu-title"
          className="font-display text-h2 text-foreground lg:sticky lg:top-24"
        >
          {title}
        </h2>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
        {items.map((item, index) => {
          const featured = index === 0 && items.length > 2;
          return (
            // The li carries the scroll reveal; the card inside keeps its own hover lift
            <li
              key={`${item.school}-${item.credential}`}
              className={cn("reveal", featured && "sm:col-span-2")}
            >
              <div
                className={cn(
                  "group/card relative flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-5 transition-all duration-300",
                  "hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-[0_12px_32px_-16px_rgb(0_0_0/0.35)]",
                  featured && "sm:flex-row sm:items-start sm:gap-5",
                )}
              >
                <OrgLogo name={item.school} className="size-12 rounded-xl" />
                {item.period && (
                  <span className="absolute right-5 top-5 rounded-full border border-border bg-raised px-2.5 py-1 font-mono text-xs tabular-nums text-muted-foreground">
                    {item.period}
                  </span>
                )}
                <div
                  className={cn(
                    "min-w-0 flex-1 space-y-1.5",
                    featured && item.period && "sm:pr-28",
                  )}
                >
                  <h3
                    className={cn(
                      "font-display font-normal leading-snug tracking-tight text-foreground text-balance",
                      featured ? "text-xl" : "text-lg",
                    )}
                  >
                    {item.credential || item.school}
                  </h3>
                  {item.credential && (
                    <p className="text-sm text-foreground/80">{item.school}</p>
                  )}
                  {item.detail && (
                    <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
                      {item.detail}
                    </p>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
