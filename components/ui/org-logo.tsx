"use client";

import Image from "next/image";
import type React from "react";
import { useLogoOverrides } from "@/components/providers/logo-provider";
import { experienceMark } from "@/lib/brands";
import { cn } from "@/lib/utils";

/** A stable colour for organisations without a logo, so each monogram still looks like its own brand. */
function hueOf(name: string): number {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return h;
}

interface OrgLogoProps {
  /** Company, school or programme name; matched against the known logos */
  name: string;
  className?: string;
}

/**
 * A rounded logo tile for a company, school or programme. Falls back to a
 * coloured monogram when there is no logo file (or the logo is too wide for a
 * square, see `wide` in lib/brands.ts). Reacts to a parent with `group/card`.
 */
export function OrgLogo({ name, className }: OrgLogoProps): React.JSX.Element {
  const mark = experienceMark(name, useLogoOverrides());
  const base = cn(
    "relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border shadow-sm transition-transform duration-300 group-hover/card:scale-105 group-hover/card:-rotate-2",
    className,
  );
  if (mark && !mark.wide) {
    return (
      <div className={cn(base, mark.dark ? "bg-neutral-900" : "bg-white")}>
        <Image
          src={mark.src}
          alt=""
          unoptimized={mark.unoptimized}
          width={mark.width}
          height={mark.height}
          className={
            mark.fill
              ? "size-full object-cover"
              : "h-auto w-auto max-h-[72%] max-w-[72%] object-contain"
          }
        />
      </div>
    );
  }
  const hue = hueOf(name);
  return (
    <div
      className={base}
      style={{
        backgroundColor: `hsl(${hue} 65% 50% / 0.14)`,
        color: `hsl(${hue} 70% 42%)`,
      }}
      aria-hidden="true"
    >
      <span className="font-display text-2xl font-medium">
        {name.trim().charAt(0).toUpperCase()}
      </span>
    </div>
  );
}
