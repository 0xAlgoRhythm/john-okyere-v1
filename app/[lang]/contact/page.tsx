import type { Metadata } from "next";
import type React from "react";
import { ContactSection } from "@/components/sections/contact-section";
import { JsonLd } from "@/components/seo/json-ld";
import { SubPageNav } from "@/components/ui/sub-page-nav";
import { getSiteSettings } from "@/lib/content/queries";
import { getDictionary, getI18n, getLocale } from "@/lib/i18n/server";
import { breadcrumbSchema } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = getDictionary(locale);
  return pageMetadata({
    site: await getSiteSettings(locale),
    locale,
    path: "/contact",
    title: t.contact.metaTitle,
    description: t.contact.metaDescription,
  });
}

export default async function ContactPage(): Promise<React.JSX.Element> {
  const { t, locale } = await getI18n();
  const site = await getSiteSettings(locale);
  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 md:py-16">
      <JsonLd
        data={breadcrumbSchema(site, locale, [
          { name: t.nav.home, path: "/" },
          { name: t.nav.contact, path: "/contact" },
        ])}
      />
      <SubPageNav path={[{ label: t.nav.contact }]} />
      <ContactSection
        name={site.name}
        links={site.links}
        headingLevel="h1"
        className="mt-10"
      />
    </div>
  );
}
