"use client";
import React from "react";
import { Link } from "@/components/i18n/link";
import { useI18n } from "@/components/i18n/provider";

interface SubPageNavProps {
  path: {
    label: string;
    href?: string;
  }[];
}

export function SubPageNav({ path }: SubPageNavProps): React.JSX.Element {
  const { t } = useI18n();
  return (
    <nav aria-label={t.nav.breadcrumb}>
      <ol className="flex min-w-0 items-center gap-2 whitespace-nowrap font-mono [&>li]:shrink-0 text-small tracking-[0.2em] text-muted-foreground list-none">
        <li>
          <span className="opacity-50" aria-hidden="true">
            ~
          </span>
        </li>
        <li>
          <Link href="/" className="hover:text-foreground transition-colors">
            {t.nav.home}
          </Link>
        </li>
        {path.map((item) => (
          <React.Fragment key={item.label}>
            <li aria-hidden="true">
              <span className="opacity-50">/</span>
            </li>
            <li className={item.href ? undefined : "min-w-0 !shrink"}>
              {item.href ? (
                <Link
                  href={item.href}
                  className="hover:text-foreground transition-colors"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  className="block truncate text-foreground"
                  aria-current="page"
                  title={item.label}
                >
                  {item.label}
                </span>
              )}
            </li>
          </React.Fragment>
        ))}
      </ol>
    </nav>
  );
}
