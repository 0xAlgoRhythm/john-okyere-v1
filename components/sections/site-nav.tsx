"use client";

import { Menu01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { usePathname } from "next/navigation";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { Link } from "@/components/i18n/link";
import { useI18n } from "@/components/i18n/provider";
import { CalBookingModal } from "@/components/sections/cal-booking-modal";
import { openMenu } from "@/components/sections/menu";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { stripLocale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/about", key: "about" },
  { href: "/work", key: "work" },
  { href: "/writing", key: "writing" },
  { href: "/research", key: "research" },
  { href: "/contact", key: "contact" },
] as const;

interface SiteNavProps {
  calUrl: string;
  name: string;
}

export function SiteNav({ calUrl, name }: SiteNavProps): React.JSX.Element {
  const pathname = stripLocale(usePathname() || "/");
  const { t } = useI18n();

  // A compact floating bar: sticky to the top, and visibly separate from the page
  return (
    <header className="nav-drop sticky top-0 z-[100] w-full px-3 pt-3 pointer-events-none">
      <div className="pointer-events-auto mx-auto flex h-12 max-w-5xl items-center justify-between gap-3 rounded-full border border-border/70 bg-background/95 pl-4 pr-1.5 shadow-[0_6px_24px_-12px_rgb(0_0_0/0.25)] backdrop-blur-xl">
        <Link
          href="/"
          className="shrink-0 whitespace-nowrap rounded-full text-[0.9375rem] font-medium tracking-tight text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {name}
        </Link>

        <nav aria-label={t.nav.main} className="hidden min-w-0 md:block">
          <ul className="flex items-center gap-0.5">
            {NAV.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "whitespace-nowrap rounded-full px-2.5 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active
                        ? "bg-foreground/10 text-foreground"
                        : "text-muted-foreground hover:bg-foreground/10 hover:text-foreground",
                    )}
                  >
                    {t.nav[item.key]}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={openMenu}
            aria-label={t.nav.searchLabel}
            className="hidden h-9 items-center gap-2 whitespace-nowrap rounded-full border border-border px-3 text-sm text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring xl:inline-flex"
          >
            <HugeiconsIcon
              icon={Search01Icon}
              size={16}
              strokeWidth={1.8}
              aria-hidden="true"
            />
            {t.nav.search}
            <kbd className="whitespace-nowrap rounded-md border border-border px-1.5 font-sans text-[0.6875rem]">
              Ctrl K
            </kbd>
          </button>
          <LanguageSwitcher />
          <ThemeToggle />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="xl:hidden"
            onClick={openMenu}
            aria-label={t.nav.openMenu}
          >
            <HugeiconsIcon
              icon={Menu01Icon}
              size={20}
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </Button>
          <CalBookingModal
            calUrl={calUrl}
            name={name}
            trigger={
              <Button
                type="button"
                size="sm"
                className="h-9 px-4"
                aria-label={t.nav.bookCall}
              >
                <span className="sm:hidden">{t.nav.bookCallShort}</span>
                <span className="hidden sm:inline">{t.nav.bookCall}</span>
              </Button>
            }
          />
        </div>
      </div>
    </header>
  );
}
