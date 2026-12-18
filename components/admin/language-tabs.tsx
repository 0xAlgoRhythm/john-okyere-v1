import Link from "next/link";
import { cn } from "@/lib/utils";

interface LanguageTabsProps {
  base: string;
  current: string;
  languages: readonly { code: string; label: string }[];
}

/** Links that switch which language version an admin form edits (?lang=…). */
export function LanguageTabs({ base, current, languages }: LanguageTabsProps) {
  return (
    <nav
      aria-label="Language"
      className="inline-flex gap-1 rounded-full border border-border p-1"
    >
      {languages.map((l) => (
        <Link
          key={l.code}
          href={l.code === "en" ? base : `${base}?lang=${l.code}`}
          aria-current={l.code === current ? "page" : undefined}
          className={cn(
            "rounded-full px-3.5 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground",
            l.code === current &&
              "bg-primary text-primary-foreground hover:text-primary-foreground",
          )}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
