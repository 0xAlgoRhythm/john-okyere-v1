import Image from "next/image";
import type React from "react";
import type { Brand } from "@/lib/brands";
import { getI18n } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

export interface Stat {
  value: string;
  label: string;
}

function isRemoteLogo(src?: string): boolean {
  return Boolean(src) && !src?.includes(".public.blob.vercel-storage.com/");
}

interface StatsStripProps {
  stats: Stat[];
  brands: readonly Brand[];
}

export async function StatsStrip({
  stats,
  brands,
}: StatsStripProps): Promise<React.JSX.Element> {
  const { t } = await getI18n();
  return (
    <section aria-label={t.stats.label} className="reveal">
      <dl className="grid grid-cols-2 gap-y-8 border-t border-border pt-10 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label}>
            <dd className="font-display text-[clamp(2.5rem,5vw,3.75rem)] font-light leading-none tracking-[-0.04em] text-foreground tabular-nums">
              {s.value}
            </dd>
            <dt className="mt-3 text-sm text-muted-foreground">{s.label}</dt>
          </div>
        ))}
      </dl>
      {brands.length > 0 && (
        <div className="marquee relative mt-14 overflow-hidden border-y border-border py-6 [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
          <p className="sr-only">
            {t.stats.workedWith}: {brands.map((b) => b.name).join(", ")}
          </p>
          <div
            className="marquee-track flex w-max items-center gap-12"
            aria-hidden="true"
          >
            {[...brands, ...brands].map((brand, i) => (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: the list is rendered twice for a seamless loop
                key={`${brand.name}-${i}`}
                className="flex h-10 items-center gap-3 whitespace-nowrap text-foreground/80"
              >
                {(brand.logo || brand.src) && (
                  <Image
                    src={brand.src ?? `/logos/${brand.logo}`}
                    alt=""
                    unoptimized={isRemoteLogo(brand.src)}
                    width={brand.width ?? 80}
                    height={brand.height ?? 80}
                    className={cn(
                      "w-auto object-contain",
                      brand.wordmark ? "h-6" : "h-9",
                      brand.whiteMark && "invert dark:invert-0",
                    )}
                  />
                )}
                {!brand.wordmark && (
                  <span className="font-display text-lg font-light tracking-tight sm:text-xl">
                    {brand.name}
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
