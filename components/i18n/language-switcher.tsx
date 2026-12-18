"use client";

import { GlobalIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import type React from "react";
import { useEffect, useId, useRef, useState } from "react";
import { useI18n } from "@/components/i18n/provider";
import {
  LOCALE_COOKIE,
  LOCALE_INFO,
  LOCALES,
  type Locale,
  localizePath,
  stripLocale,
} from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

/** Remembers an explicit choice so the proxy stops following the browser's language. */
export function rememberLocale(locale: Locale): void {
  // biome-ignore lint/suspicious/noDocumentCookie: a plain first-party preference cookie, read by the proxy
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
}

/** Path of the current page in another language. */
export function useAlternatePath(): (locale: Locale) => string {
  const pathname = usePathname() || "/";
  const bare = stripLocale(pathname);
  return (locale) => localizePath(locale, bare);
}

export function LanguageSwitcher({
  className,
}: {
  className?: string;
}): React.JSX.Element {
  const { locale, t } = useI18n();
  const pathFor = useAlternatePath();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent): void => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`${t.nav.language}: ${LOCALE_INFO[locale].name}`}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <HugeiconsIcon
          icon={GlobalIcon}
          size={16}
          strokeWidth={1.8}
          aria-hidden="true"
        />
        <span className="hidden font-medium min-[400px]:inline">
          {LOCALE_INFO[locale].short}
        </span>
      </button>
      <ul
        id={menuId}
        hidden={!open}
        className="absolute right-0 top-full z-[120] mt-2 min-w-40 rounded-2xl border border-border bg-background p-1.5 shadow-lg"
      >
        {LOCALES.map((code) => (
          <li key={code}>
            <NextLink
              href={pathFor(code)}
              hrefLang={LOCALE_INFO[code].hreflang}
              lang={LOCALE_INFO[code].htmlLang}
              aria-current={code === locale ? "true" : undefined}
              onClick={() => {
                rememberLocale(code);
                setOpen(false);
              }}
              className={cn(
                "flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm transition-colors hover:bg-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                code === locale ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {LOCALE_INFO[code].name}
              {code === locale && (
                <HugeiconsIcon
                  icon={Tick02Icon}
                  size={16}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              )}
            </NextLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
