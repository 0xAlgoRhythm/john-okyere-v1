import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { Metadata } from "next";
import Image from "next/image";
import type React from "react";
import { Link } from "@/components/i18n/link";
import { CalBookingModal } from "@/components/sections/cal-booking-modal";
import { Moments } from "@/components/sections/moments";
import { PhotoWall } from "@/components/sections/photo-wall";
import { SocialLinks } from "@/components/sections/social-links";
import { TravelGlobe } from "@/components/sections/travel-globe";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { HighlightedText } from "@/components/ui/highlighted-text";
import { SubPageNav } from "@/components/ui/sub-page-nav";
import {
  getAboutPage,
  getAwards,
  getExperiences,
  getHighlights,
  getSiteSettings,
  getWorks,
} from "@/lib/content/queries";
import { GALLERY_EVENTS } from "@/lib/gallery/events";
import { fill } from "@/lib/i18n/config";
import { getDictionary, getI18n, getLocale } from "@/lib/i18n/server";
import { breadcrumbSchema, profilePageSchema } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { TRAVEL_PLACES } from "@/lib/travel/places";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = getDictionary(locale);
  return pageMetadata({
    site: await getSiteSettings(locale),
    locale,
    path: "/about",
    title: t.about.metaTitle,
    description: t.about.metaDescription,
    type: "profile",
  });
}

export default async function AboutPage(): Promise<React.JSX.Element> {
  const { t, locale } = await getI18n();
  const [about, site, works, experiences, awards, highlights] =
    await Promise.all([
      getAboutPage(locale),
      getSiteSettings(locale),
      getWorks(locale),
      getExperiences(locale),
      getAwards(locale),
      getHighlights(locale),
    ]);

  const facts = [
    { value: t.about.basedInValue, label: t.about.basedIn },
    { value: String(works.length), label: t.about.products },
    { value: String(experiences.length), label: t.about.roles },
    { value: String(highlights.length), label: t.about.talks },
    { value: String(awards.length), label: t.about.awards },
  ].filter((f) => f.value !== "0");

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 md:py-16">
      <JsonLd data={profilePageSchema(site, locale)} />
      <JsonLd
        data={breadcrumbSchema(site, locale, [
          { name: t.nav.home, path: "/" },
          { name: t.nav.about, path: "/about" },
        ])}
      />
      <SubPageNav path={[{ label: t.nav.about }]} />

      {/* Opening */}
      <section className="mt-10 grid items-end gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-7">
          <h1
            className="rise font-display text-display text-foreground text-balance"
            style={{ "--i": 0 } as React.CSSProperties}
          >
            {about.headline}
          </h1>
          <p
            className="rise mt-8 max-w-[38rem] text-lead text-muted-foreground text-pretty"
            style={{ "--i": 1 } as React.CSSProperties}
          >
            <HighlightedText text={about.intro} />
          </p>
          <div
            className="rise mt-8 flex flex-wrap items-center gap-4"
            style={{ "--i": 2 } as React.CSSProperties}
          >
            <SocialLinks links={site.links} />
          </div>
        </div>
        {about.portrait && (
          <div
            className="rise lg:col-span-5"
            style={{ "--i": 1 } as React.CSSProperties}
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-raised">
              <Image
                src={about.portrait}
                alt={fill(t.about.portraitAlt, { name: site.name })}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 34vw"
                className="object-cover"
              />
            </div>
          </div>
        )}
      </section>

      <dl className="reveal mt-16 grid grid-cols-2 gap-y-8 border-y border-border py-10 sm:grid-cols-3 lg:grid-cols-5">
        {facts.map((f) => (
          <div key={f.label}>
            <dd className="font-display text-[clamp(2rem,4vw,3rem)] font-light leading-none tracking-[-0.04em] text-foreground tabular-nums">
              {f.value}
            </dd>
            <dt className="mt-2 text-sm text-muted-foreground">{f.label}</dt>
          </div>
        ))}
      </dl>

      {/* Story */}
      {about.story.length > 0 && (
        <section aria-labelledby="story-title" className="story relative mt-24">
          <h2
            id="story-title"
            className="reveal font-display text-h2 text-foreground"
          >
            {t.about.storyTitle}
          </h2>
          <div className="relative mt-14">
            {/* timeline line: fills as you scroll */}
            <div
              aria-hidden="true"
              className="absolute top-0 bottom-0 left-[7px] w-px bg-border lg:left-1/2"
            >
              <div className="story-progress absolute inset-0 bg-sea" />
            </div>
            <ol className="space-y-20 lg:space-y-28">
              {about.story.map((chapter, i) => {
                const flip = i % 2 === 1;
                return (
                  <li
                    key={`${chapter.title}-${chapter.period}`}
                    className="relative grid gap-8 pl-10 lg:grid-cols-2 lg:gap-20 lg:pl-0"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute top-2 left-0 size-[15px] rounded-full border-4 border-background bg-sea lg:left-1/2 lg:-translate-x-1/2"
                    />
                    <div
                      className={cn(
                        "reveal self-center",
                        flip ? "lg:order-2 lg:pl-4" : "lg:pr-4 lg:text-right",
                      )}
                    >
                      {chapter.period && (
                        <p className="text-sm font-medium text-sea">
                          {chapter.period}
                        </p>
                      )}
                      <h3 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-light leading-tight tracking-[-0.03em] text-foreground">
                        {chapter.title}
                      </h3>
                      <p
                        className={cn(
                          "mt-4 max-w-xl text-muted-foreground text-pretty",
                          !flip && "lg:ml-auto",
                        )}
                      >
                        {chapter.text}
                      </p>
                    </div>
                    {!chapter.image && chapter.period && (
                      <p
                        aria-hidden="true"
                        className={cn(
                          "hidden self-center font-display text-[clamp(3rem,7vw,6rem)] font-light leading-none tracking-[-0.04em] text-foreground/10 lg:block",
                          flip ? "lg:order-1 lg:text-right" : "",
                        )}
                      >
                        {chapter.period}
                      </p>
                    )}
                    {chapter.image && (
                      <figure className={cn(flip && "lg:order-1")}>
                        <div className="unveil relative aspect-[4/3] overflow-hidden rounded-[1.75rem] bg-raised">
                          <Image
                            src={chapter.image}
                            alt={chapter.caption || chapter.title}
                            fill
                            sizes="(max-width: 1024px) 100vw, 34rem"
                            className="object-cover"
                          />
                        </div>
                        {chapter.caption && (
                          <figcaption className="mt-3 text-sm text-muted-foreground">
                            {chapter.caption}
                          </figcaption>
                        )}
                      </figure>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      )}

      {/* Education */}
      <section
        aria-labelledby="travel-title"
        className="mt-28 border-t border-border pt-16"
      >
        <div className="mb-10 max-w-2xl space-y-3">
          <h2
            id="travel-title"
            className="font-display text-h2 text-foreground"
          >
            {t.travel.title}
          </h2>
          <p className="text-muted-foreground text-pretty">{t.travel.intro}</p>
          {locale !== "en" && (
            <p className="text-xs text-muted-foreground">{t.travel.note}</p>
          )}
        </div>
        <TravelGlobe
          places={TRAVEL_PLACES}
          labels={{
            hint: t.travel.hint,
            places: t.travel.places,
            dragHint: t.travel.dragHint,
            seePhotos: t.travel.seePhotos,
          }}
        />
      </section>

      {about.education.length > 0 && (
        <section
          aria-labelledby="edu-title"
          className="reveal mt-28 grid gap-10 border-t border-border pt-16 lg:grid-cols-12"
        >
          <div className="lg:col-span-4">
            <h2 id="edu-title" className="font-display text-h2 text-foreground">
              {t.about.educationTitle}
            </h2>
          </div>
          <ul className="divide-y divide-border lg:col-span-8">
            {about.education.map((item) => (
              <li
                key={`${item.school}-${item.credential}`}
                className="grid gap-1 py-6 first:pt-0 sm:grid-cols-[1fr_auto] sm:gap-6"
              >
                <div>
                  <p className="text-lg text-foreground">
                    {item.credential || item.school}
                  </p>
                  {item.credential && (
                    <p className="text-muted-foreground">{item.school}</p>
                  )}
                  {item.detail && (
                    <p className="mt-2 max-w-lg text-sm text-muted-foreground">
                      {item.detail}
                    </p>
                  )}
                </div>
                {item.period && (
                  <p className="text-sm text-muted-foreground tabular-nums sm:text-right">
                    {item.period}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Photo wall */}
      <section
        id="moments"
        aria-labelledby="moments-title"
        className="mt-28 scroll-mt-24 border-t border-border pt-16"
      >
        <div className="mb-12 max-w-2xl space-y-3">
          <h2
            id="moments-title"
            className="font-display text-h2 text-foreground"
          >
            {t.moments.title}
          </h2>
          <p className="text-muted-foreground text-pretty">{t.moments.intro}</p>
          {locale !== "en" && (
            <p className="text-xs text-muted-foreground">{t.moments.note}</p>
          )}
        </div>
        <Moments
          events={GALLERY_EVENTS}
          labels={{ photos: t.moments.photos, website: t.moments.website }}
        />
      </section>

      {about.showGallery && highlights.length > 0 && (
        <section
          aria-labelledby="photos-title"
          className="mt-28 border-t border-border pt-16"
        >
          <div className="reveal mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <h2
              id="photos-title"
              className="font-display text-h2 text-foreground"
            >
              {t.about.photosTitle}
            </h2>
            <p className="max-w-sm text-muted-foreground">
              {t.about.photosIntro}
            </p>
          </div>
          <PhotoWall photos={highlights} />
        </section>
      )}

      <section className="reveal mt-24 flex flex-col items-start gap-6 rounded-[1.75rem] bg-raised p-8 sm:flex-row sm:items-center sm:justify-between sm:p-12">
        <p className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-light leading-tight tracking-[-0.03em] text-foreground">
          {t.about.ctaTitle}
        </p>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/work">
              {t.about.seeWork}
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                size={18}
                strokeWidth={1.8}
                aria-hidden="true"
              />
            </Link>
          </Button>
          <CalBookingModal
            calUrl={site.links.cal}
            name={site.name}
            trigger={
              <Button type="button" variant="outline" size="lg">
                {t.nav.bookCall}
              </Button>
            }
          />
        </div>
      </section>
    </div>
  );
}
