"use client";

import NextLink from "next/link";
import type React from "react";
import { useI18n } from "@/components/i18n/provider";
import { localizePath } from "@/lib/i18n/config";

type LinkProps = React.ComponentProps<typeof NextLink>;

/** next/link that keeps visitors in their language: "/work" becomes "/pt/work" on Portuguese pages. */
export function Link({ href, ...props }: LinkProps): React.JSX.Element {
  const { locale } = useI18n();
  const target = typeof href === "string" ? localizePath(locale, href) : href;
  return <NextLink href={target} {...props} />;
}
