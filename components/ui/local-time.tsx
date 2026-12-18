"use client";

import type React from "react";
import { useEffect, useState } from "react";

/** Ghana and Brazil (Brasília time, the national reference). */
const ZONES = [
  { code: "GH", zone: "Africa/Accra" },
  { code: "BR", zone: "America/Sao_Paulo" },
] as const;

const formatters = ZONES.map(
  (z) =>
    new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: z.zone,
    }),
);

/** Current time where John works. Renders nothing on the server so markup never mismatches. */
export function LocalTime(): React.JSX.Element | null {
  const [now, setNow] = useState<string[] | null>(null);

  useEffect(() => {
    const tick = (): void => {
      const date = new Date();
      setNow(formatters.map((f) => f.format(date)));
    };
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);

  if (!now) return null;
  return (
    <span className="inline-flex gap-2 tabular-nums">
      {ZONES.map((z, i) => (
        <time key={z.code} title={z.zone}>
          <span className="text-muted-foreground/70">{z.code}</span> {now[i]}
        </time>
      ))}
    </span>
  );
}
