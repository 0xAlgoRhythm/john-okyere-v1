"use client";

import type React from "react";
import { createContext, useContext, useMemo } from "react";
import { DEFAULT_LOCALE, type Locale, localizePath } from "@/lib/i18n/config";
import { type Dictionary, en } from "@/lib/i18n/dictionaries/en";

interface I18nValue {
  locale: Locale;
  t: Dictionary;
  href: (path: string) => string;
}

const I18nContext = createContext<I18nValue>({
  locale: DEFAULT_LOCALE,
  t: en,
  href: (path) => path,
});

interface I18nProviderProps {
  locale: Locale;
  dictionary: Dictionary;
  children: React.ReactNode;
}

/** Gives client components the page language and its interface text. */
export function I18nProvider({
  locale,
  dictionary,
  children,
}: I18nProviderProps): React.JSX.Element {
  const value = useMemo<I18nValue>(
    () => ({
      locale,
      t: dictionary,
      href: (path) => localizePath(locale, path),
    }),
    [locale, dictionary],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  return useContext(I18nContext);
}
