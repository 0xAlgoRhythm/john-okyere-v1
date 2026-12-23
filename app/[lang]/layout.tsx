import "../globals.css";
import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { ThemeProvider } from "next-themes";
import type React from "react";
import { I18nProvider } from "@/components/i18n/provider";
import { LogoProvider } from "@/components/providers/logo-provider";
import { ShellProvider } from "@/components/providers/shell-provider";
import { Menu } from "@/components/sections/menu";
import { SiteNav } from "@/components/sections/site-nav";
import { JsonLd } from "@/components/seo/json-ld";
import { ImageViewer } from "@/components/shells/image-viewer";
import { Footer } from "@/components/ui/footer";
import { getLogoOverrides, getSiteSettings } from "@/lib/content/queries";
import { bodyClassName } from "@/lib/fonts";
import { isLocale, LOCALE_INFO, LOCALES, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/server";
import { personSchema, websiteSchema } from "@/lib/seo/json-ld";
import { siteOrigin } from "@/lib/seo/metadata";

/** Only /en (served at the root), /pt and /es exist; anything else is a 404. */
export const dynamicParams = false;

export function generateStaticParams(): { lang: Locale }[] {
  return LOCALES.map((lang) => ({ lang }));
}

interface LangLayoutProps {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}

const KEYWORDS: Record<Locale, string[]> = {
  en: [
    "John Okyere",
    "software engineer",
    "AI engineer",
    "blockchain developer",
    "smart contract engineer",
    "Web3 engineer",
    "full-stack developer",
    "Ghana",
    "Brazil",
  ],
  pt: [
    "John Okyere",
    "engenheiro de software",
    "engenheiro de IA",
    "desenvolvedor blockchain",
    "contratos inteligentes",
    "desenvolvedor Web3",
    "desenvolvedor full-stack",
    "Brasil",
    "Gana",
  ],
  es: [
    "John Okyere",
    "ingeniero de software",
    "ingeniero de IA",
    "desarrollador blockchain",
    "contratos inteligentes",
    "desarrollador Web3",
    "desarrollador full-stack",
    "Ghana",
    "Brasil",
  ],
};

export async function generateMetadata({
  params,
}: LangLayoutProps): Promise<Metadata> {
  const { lang } = await params;
  const locale: Locale = isLocale(lang) ? lang : "en";
  const site = await getSiteSettings(locale);
  return {
    metadataBase: new URL(siteOrigin(site)),
    title: {
      default: `${site.name} | ${site.title}`,
      template: `%s - ${site.name}`,
    },
    description: site.description,
    applicationName: site.name,
    keywords: KEYWORDS[locale],
    authors: [{ name: site.name, url: siteOrigin(site) }],
    creator: site.name,
    publisher: site.name,
    formatDetection: { email: false, address: false, telephone: false },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    twitter: {
      card: "summary_large_image",
      creator: "@0xmhiskall",
      site: "@0xmhiskall",
    },
    verification: {
      google: site.seo.googleVerification || undefined,
      other: site.seo.bingVerification
        ? { "msvalidate.01": site.seo.bingVerification }
        : undefined,
    },
    appleWebApp: {
      capable: true,
      title: site.name,
      statusBarStyle: "black-translucent",
    },
  };
}

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: dark)", color: "black" },
  ],
};

export default async function LangLayout({
  children,
  params,
}: LangLayoutProps): Promise<React.JSX.Element> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang;
  const t = getDictionary(locale);
  const [site, logos] = await Promise.all([
    getSiteSettings(locale),
    getLogoOverrides(),
  ]);

  return (
    <html lang={LOCALE_INFO[locale].htmlLang} suppressHydrationWarning>
      <body className={bodyClassName}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <I18nProvider locale={locale} dictionary={t}>
            <LogoProvider overrides={logos}>
              <JsonLd data={personSchema(site, locale)} />
              <JsonLd data={websiteSchema(site, locale)} />
              <a
                href="#main"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
              >
                {t.nav.skipToContent}
              </a>
              <Menu links={site.links} />
              <ShellProvider />
              <SiteNav calUrl={site.links.cal} name={site.name} />
              <main id="main" className="min-h-screen">
                {children}
              </main>
              <Footer links={site.links} />
              <ImageViewer />
            </LogoProvider>
          </I18nProvider>
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  );
}
