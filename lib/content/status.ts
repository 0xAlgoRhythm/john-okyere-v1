import type { Dictionary } from "@/lib/i18n/dictionaries/en";

/** Project status as a translated label and a colour dot. */
export function getStatus(
  raw: string,
  t: Dictionary,
): { label: string; dot: string } {
  const s = (raw || "live").toLowerCase();
  if (s.includes("archived"))
    return { label: t.status.archived, dot: "bg-muted-foreground" };
  if (s.includes("wip") || s.includes("progress"))
    return { label: t.status.inProgress, dot: "bg-iris" };
  if (s === "live") return { label: t.status.live, dot: "bg-sea" };
  return { label: raw.charAt(0).toUpperCase() + raw.slice(1), dot: "bg-sea" };
}
