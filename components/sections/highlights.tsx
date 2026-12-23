"use client";

import Image from "next/image";
import React, { useState } from "react";
import { useI18n } from "@/components/i18n/provider";
import {
  SectionContent,
  SectionGrid,
  SectionTitle,
} from "@/components/ui/section-grid";
import type { Highlight } from "@/lib/content/queries";
import { fill } from "@/lib/i18n/config";
import { useImageStore } from "@/lib/store/use-image";
import { cn } from "@/lib/utils";

const HighlightImage = React.memo(function HighlightImage({
  src,
  alt,
  index,
}: {
  src: string;
  alt: string;
  index: number;
}) {
  const [isLoading, setIsLoading] = useState(true);
  const { t } = useI18n();
  // Use selective selectors to prevent re-rendering when other store values change
  const setSelectedImage = useImageStore((state) => state.setSelectedImage);
  const setDialogOpen = useImageStore((state) => state.setDialogOpen);
  const [isPending, startTransition] = React.useTransition();

  function handleClick() {
    // Use startTransition to defer the heavy Dialog opening logic
    startTransition(() => {
      setSelectedImage(src, alt);
      setDialogOpen(true);
    });
  }

  return (
    <button
      type="button"
      className={cn(
        "group/img relative block w-full overflow-hidden rounded-2xl bg-raised outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        isPending && "opacity-70",
      )}
      onClick={handleClick}
      aria-label={fill(t.home.viewPhoto, { title: alt })}
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden">
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 640px) 78vw, (max-width: 1024px) 44vw, 24rem"
          loading={index < 3 ? "eager" : "lazy"}
          className={cn(
            "aspect-[4/5] object-cover transition-[transform,filter] duration-700 ease-out group-hover/img:scale-[1.04]",
            isLoading && "blur-md",
          )}
          onLoad={() => setIsLoading(false)}
        />
      </div>
    </button>
  );
});

interface HighlightsProps {
  highlights: Highlight[];
}

export const Highlights = React.memo(function Highlights({
  highlights,
}: HighlightsProps) {
  // Limit to top 32 items to maintain performance and avoid INP bottlenecks
  const displayHighlights = highlights.slice(0, 32);
  const { t } = useI18n();

  return (
    <SectionGrid>
      <SectionTitle wide intro={t.home.highlightsIntro}>
        {t.home.highlightsTitle}
      </SectionTitle>
      <SectionContent wide>
        <ul className="-mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8 no-scrollbar">
          {displayHighlights.map((item, index: number) => (
            <li
              key={item.id}
              className="w-[78%] shrink-0 snap-start sm:w-[44%] lg:w-[31%]"
            >
              <HighlightImage src={item.image} alt={item.title} index={index} />
              <p className="mt-3 text-sm text-muted-foreground text-pretty">
                {item.title}
              </p>
            </li>
          ))}
        </ul>
      </SectionContent>
    </SectionGrid>
  );
});
