"use client";

import Image from "next/image";
import type React from "react";
import { useI18n } from "@/components/i18n/provider";
import type { Highlight } from "@/lib/content/queries";
import { fill } from "@/lib/i18n/config";
import { useImageStore } from "@/lib/store/use-image";

interface PhotoWallProps {
  photos: Pick<Highlight, "id" | "image" | "title">[];
}

/** Masonry wall of event photos; each opens in the site's image viewer. */
export function PhotoWall({ photos }: PhotoWallProps): React.JSX.Element {
  const setSelectedImage = useImageStore((s) => s.setSelectedImage);
  const setDialogOpen = useImageStore((s) => s.setDialogOpen);
  const { t } = useI18n();

  return (
    <ul className="columns-2 gap-4 md:columns-3 lg:columns-4 [&>li]:mb-4">
      {photos.map((photo) => (
        <li key={photo.id} className="reveal break-inside-avoid">
          <button
            type="button"
            onClick={() => {
              setSelectedImage(photo.image, photo.title);
              setDialogOpen(true);
            }}
            aria-label={fill(t.home.viewPhoto, { title: photo.title })}
            className="group block w-full overflow-hidden rounded-2xl bg-raised text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Image
              src={photo.image}
              alt={photo.title}
              width={600}
              height={600}
              loading="lazy"
              sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 18rem"
              className="h-auto w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
          </button>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            {photo.title}
          </p>
        </li>
      ))}
    </ul>
  );
}
