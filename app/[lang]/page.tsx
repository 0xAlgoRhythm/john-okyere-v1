import type { Metadata } from "next";
import type React from "react";
import { Awards } from "@/components/sections/awards";
import { ContactSection } from "@/components/sections/contact-section";
import { Experience } from "@/components/sections/experience";
import { Hero } from "@/components/sections/hero";
import { Highlights } from "@/components/sections/highlights";
import { Research } from "@/components/sections/research";
import { SelectedWork } from "@/components/sections/selected-work";
import { Services } from "@/components/sections/services";
import { StatsStrip } from "@/components/sections/stats-strip";
import { TravelGlobe } from "@/components/sections/travel-globe";
import { Writing } from "@/components/sections/writing";
import { SectionGrid, SectionTitle } from "@/components/ui/section-grid";
import { brandsWithOverrides } from "@/lib/brands";
import {
  getAwards,
  getExperiences,
  getHighlights,
  getLogoOverrides,
  getResearch,
  getSiteSettings,
  getWorks,
  getWritings,
} from "@/lib/content/queries";
import { parseServices } from "@/lib/content/services";
import { getI18n, getLocale } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/seo/metadata";
import { localizedPlaces } from "@/lib/travel/places.i18n";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return pageMetadata({
    site: await getSiteSettings(locale),
    locale,
    path: "/",
  });
}

export default async function Home(): Promise<React.JSX.Element> {
  const { t, locale } = await getI18n();
  const [
    siteConfig,
    works,
    experiences,
    writings,
    research,
    awards,
    highlights,
    logos,
  ] = await Promise.all([
    getSiteSettings(locale),
    getWorks(locale),
    getExperiences(locale),
    getWritings(locale),
    getResearch(locale),
    getAwards(locale),
    getHighlights(locale),
    getLogoOverrides(),
  ]);

  const stats = [
    { value: String(works.length), label: t.stats.projects },
    { value: String(experiences.length), label: t.stats.roles },
    { value: String(awards.length), label: t.stats.awards },
    { value: String(highlights.length), label: t.stats.talks },
  ].filter((s) => s.value !== "0");

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <Hero
        name={siteConfig.name}
        title={siteConfig.title}
        headline={siteConfig.about.headline}
        bio={siteConfig.about.bio}
        calUrl={siteConfig.links.cal}
        links={siteConfig.links}
        availability={siteConfig.about.availability}
        location={siteConfig.about.location}
        portrait={siteConfig.about.portrait}
        portraitCaption={siteConfig.about.portraitCaption}
      />
      <StatsStrip stats={stats} brands={brandsWithOverrides(logos)} />
      <div className="mt-16 sm:mt-24">
        <Services services={parseServices(siteConfig.about.services)} />
        <SelectedWork projects={works} />
        <Experience experiences={experiences} />
        <SectionGrid id="travel">
          <SectionTitle wide intro={t.travel.intro}>
            {t.travel.title}
          </SectionTitle>
          <div className="col-span-12 mt-4">
            <TravelGlobe
              places={localizedPlaces(locale)}
              labels={{
                hint: t.travel.hint,
                places: t.travel.places,
                dragHint: t.travel.dragHint,
                seePhotos: t.travel.seePhotos,
              }}
            />
          </div>
        </SectionGrid>
        <Highlights highlights={highlights} />
        <Writing posts={writings} />
        <Research research={research} />
        <Awards awards={awards} />
        <div className="reveal border-t border-border py-16 sm:py-24">
          <ContactSection name={siteConfig.name} links={siteConfig.links} />
        </div>
      </div>
    </div>
  );
}
