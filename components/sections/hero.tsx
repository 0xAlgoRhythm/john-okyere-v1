import { ArrowRight01Icon, Download04Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import type React from "react";
import { Link } from "@/components/i18n/link";
import { CalBookingModal } from "@/components/sections/cal-booking-modal";
import { SocialLinks } from "@/components/sections/social-links";
import { Button } from "@/components/ui/button";
import { HighlightedText } from "@/components/ui/highlighted-text";
import { LocalTime } from "@/components/ui/local-time";
import type { SiteSettings } from "@/lib/content/site-settings";
import { fill } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";

interface HeroProps {
  name: string;
  title: string;
  headline: string;
  bio: string;
  calUrl: string;
  links: SiteSettings["links"];
  availability: string;
  location: string;
  portrait: string;
  portraitCaption: string;
}

export async function Hero({
  name,
  title,
  headline,
  bio,
  calUrl,
  links,
  availability,
  location,
  portrait,
  portraitCaption,
}: HeroProps): Promise<React.JSX.Element> {
  const { t } = await getI18n();
  return (
    <section className="grid items-center gap-10 pt-10 pb-16 sm:pt-16 lg:grid-cols-12 lg:gap-12 lg:pt-20 lg:pb-24">
      <div
        className={
          portrait
            ? "text-display-fit lg:col-span-7"
            : "text-display-fit lg:col-span-10"
        }
      >
        <div
          className="rise flex flex-wrap items-center gap-x-4 gap-y-2 text-sm"
          style={{ "--i": 0 } as React.CSSProperties}
        >
          {availability && (
            <span className="inline-flex items-center gap-2 rounded-full border border-sea/30 bg-sea/10 px-3 py-1 text-foreground">
              <span className="relative flex size-2" aria-hidden="true">
                <span className="absolute inline-flex size-full rounded-full bg-sea opacity-60 motion-safe:animate-ping" />
                <span className="relative inline-flex size-2 rounded-full bg-sea" />
              </span>
              {availability}
            </span>
          )}
          <span className="text-muted-foreground">
            {title}
            {location && ` · ${location}`} <LocalTime />
          </span>
        </div>
        <h1
          className="rise mt-6 font-display text-display text-foreground text-balance"
          style={{ "--i": 1 } as React.CSSProperties}
        >
          {headline}
        </h1>
        <p
          className="rise mt-7 max-w-[36rem] text-lead text-muted-foreground text-pretty"
          style={{ "--i": 2 } as React.CSSProperties}
        >
          <span className="text-foreground">
            {fill(t.hero.intro, { name })}
          </span>{" "}
          <HighlightedText text={bio} />
        </p>
        <div
          className="rise mt-9 flex flex-wrap gap-3"
          style={{ "--i": 3 } as React.CSSProperties}
        >
          <CalBookingModal
            calUrl={calUrl}
            name={name}
            trigger={
              <Button type="button" size="lg">
                {t.nav.bookCall}
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  size={18}
                  strokeWidth={1.8}
                  aria-hidden="true"
                  className="transition-transform group-hover/btn:translate-x-0.5"
                />
              </Button>
            }
          />
          <Button asChild variant="outline" size="lg">
            <Link href="/work">{t.hero.seeWork}</Link>
          </Button>
        </div>
        <div
          className="rise mt-8 flex flex-wrap items-center gap-x-5 gap-y-4"
          style={{ "--i": 4 } as React.CSSProperties}
        >
          <SocialLinks links={links} />
          {links.resume && (
            <a
              href={links.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <HugeiconsIcon
                icon={Download04Icon}
                size={16}
                strokeWidth={1.8}
                aria-hidden="true"
              />
              {t.hero.downloadResume}
            </a>
          )}
        </div>
      </div>

      {portrait && (
        <figure
          className="rise relative lg:col-span-5"
          style={{ "--i": 2 } as React.CSSProperties}
        >
          <div className="relative mx-auto aspect-[4/5] max-h-[calc(100svh-9rem)] overflow-hidden rounded-[1.75rem] bg-raised">
            <Image
              src={portrait}
              alt={
                portraitCaption
                  ? fill(t.hero.portraitAlt, { name, caption: portraitCaption })
                  : name
              }
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 36vw"
              className="object-cover"
            />
          </div>
          {portraitCaption && (
            <figcaption className="absolute bottom-4 left-4 rounded-full bg-background/85 px-3.5 py-1.5 text-xs text-foreground backdrop-blur-md">
              {portraitCaption}
            </figcaption>
          )}
        </figure>
      )}
    </section>
  );
}
