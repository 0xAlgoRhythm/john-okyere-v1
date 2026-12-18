import type React from "react";
import { PhotoWall } from "@/components/sections/photo-wall";
import type { GalleryEvent } from "@/lib/gallery/events";

interface MomentsProps {
  events: readonly GalleryEvent[];
  labels: { photos: string; website: string };
}

/** About page, "Moments": each event with what happened and its photos (same wall and viewer as the photo section). */
export function Moments({ events, labels }: MomentsProps): React.JSX.Element {
  return (
    <ol className="space-y-20">
      {events.map((event) => {
        const meta = [event.when, event.where].filter(Boolean).join(" · ");
        return (
          <li key={event.slug} id={event.slug} className="scroll-mt-24">
            <article
              aria-labelledby={`moment-${event.slug}`}
              className="space-y-6"
            >
              <header className="grid gap-3 lg:grid-cols-12 lg:gap-10">
                <div className="space-y-1 lg:col-span-4">
                  {meta && (
                    <p className="text-sm text-muted-foreground">{meta}</p>
                  )}
                  <h3
                    id={`moment-${event.slug}`}
                    className="font-display text-2xl font-light tracking-[-0.02em] text-foreground text-pretty"
                  >
                    {event.title}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {labels.photos.replace(
                      "{count}",
                      String(event.photos.length),
                    )}
                  </p>
                </div>
                <div className="space-y-3 lg:col-span-8">
                  <p className="max-w-2xl text-muted-foreground text-pretty">
                    {event.summary}
                  </p>
                  {event.href && (
                    <a
                      href={event.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block border-b border-dashed border-foreground/60 text-sm text-foreground transition-colors duration-200 hover:border-foreground"
                    >
                      {labels.website}: {event.href.replace(/^https?:\/\//, "")}
                    </a>
                  )}
                </div>
              </header>
              <PhotoWall
                photos={event.photos.map((p) => ({
                  id: p.file,
                  image: `/gallery/${p.file}`,
                  title: p.alt,
                }))}
              />
            </article>
          </li>
        );
      })}
    </ol>
  );
}
