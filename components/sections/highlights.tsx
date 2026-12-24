"use client";

import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import React, { useCallback, useEffect, useRef, useState } from "react";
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

const AUTO_MS = 3500;
const DRAG_THRESHOLD = 6;

const arrowClass =
  "flex size-10 cursor-pointer items-center justify-center rounded-full border border-foreground/25 bg-card text-foreground shadow-xs transition-colors hover:border-foreground/60 hover:bg-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-40";

export const Highlights = React.memo(function Highlights({
  highlights,
}: HighlightsProps) {
  // Limit to top 32 items to maintain performance and avoid INP bottlenecks
  const displayHighlights = highlights.slice(0, 32);
  const { t } = useI18n();
  const listRef = useRef<HTMLUListElement>(null);
  const paused = useRef(false);
  const visible = useRef(false);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(
    null,
  );
  const [edge, setEdge] = useState({ start: true, end: false });

  const updateEdge = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    const next = {
      start: el.scrollLeft < 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    };
    setEdge((prev) =>
      prev.start === next.start && prev.end === next.end ? prev : next,
    );
  }, []);

  const step = useCallback((dir: 1 | -1) => {
    const el = listRef.current;
    if (!el) return;
    const card = el.querySelector("li");
    const width = (card?.getBoundingClientRect().width ?? el.clientWidth) + 20;
    el.scrollBy({ left: dir * width, behavior: "smooth" });
  }, []);

  // Moves on by itself while the strip is on screen; stops under the pointer, on focus or while dragging
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const io = new IntersectionObserver(([entry]) => {
      visible.current = Boolean(entry?.isIntersecting);
    });
    io.observe(el);
    const timer = window.setInterval(() => {
      if (reduced.matches || paused.current || !visible.current || drag.current)
        return;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
      if (atEnd) el.scrollTo({ left: 0, behavior: "smooth" });
      else step(1);
    }, AUTO_MS);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, [step]);

  function onPointerDown(e: React.PointerEvent<HTMLUListElement>): void {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag.current = {
      x: e.clientX,
      left: e.currentTarget.scrollLeft,
      moved: false,
    };
  }
  function onPointerMove(e: React.PointerEvent<HTMLUListElement>): void {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) < DRAG_THRESHOLD) return;
    if (!d.moved) {
      d.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.classList.add("snap-none", "cursor-grabbing");
    }
    e.currentTarget.scrollLeft = d.left - dx;
  }
  function endDrag(e: React.PointerEvent<HTMLUListElement>): void {
    const d = drag.current;
    if (!d) return;
    e.currentTarget.classList.remove("snap-none", "cursor-grabbing");
    // Keep `drag` set until the click that follows a drag has been swallowed
    if (d.moved) {
      window.setTimeout(() => {
        drag.current = null;
      }, 0);
    } else drag.current = null;
  }

  return (
    <SectionGrid>
      <SectionTitle wide intro={t.home.highlightsIntro}>
        {t.home.highlightsTitle}
      </SectionTitle>
      <SectionContent wide>
        {/* biome-ignore lint/a11y/noNoninteractiveElementInteractions: mouse drag is an extra; the arrow buttons and keyboard scrolling stay available */}
        <ul
          ref={listRef}
          onScroll={updateEdge}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={(e) => {
            if (drag.current?.moved) {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
          onMouseEnter={() => {
            paused.current = true;
          }}
          onMouseLeave={() => {
            paused.current = false;
          }}
          onFocus={() => {
            paused.current = true;
          }}
          onBlur={() => {
            paused.current = false;
          }}
          className="-mx-5 flex cursor-grab snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8 no-scrollbar"
        >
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
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            className={arrowClass}
            onClick={() => step(-1)}
            disabled={edge.start}
            aria-label={t.home.highlightsPrev}
          >
            <HugeiconsIcon
              icon={ArrowLeft01Icon}
              size={18}
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            className={arrowClass}
            onClick={() => step(1)}
            disabled={edge.end}
            aria-label={t.home.highlightsNext}
          >
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              size={18}
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </button>
        </div>
      </SectionContent>
    </SectionGrid>
  );
});
