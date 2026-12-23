import { z } from "zod";

/**
 * Logos set from Admin → Logos. They sit in one settings row and win over the
 * built-in files in lib/brands.ts. No database migration is needed.
 */
export const LOGOS_KEY = "logos";

export const logoOverrideSchema = z.object({
  /** Organisation name, matched against company and school names (case-insensitive) */
  name: z.string().trim().min(1).max(120),
  /** Address of the image: /logos/x.png, /images/x.png or an https:// URL */
  logo: z
    .string()
    .trim()
    .max(500)
    .refine((v) => /^(\/(?!\/)|https:\/\/)/.test(v), {
      message: "Use an https:// address or a path starting with /",
    }),
  /** The logo is white only, so it sits on a dark tile */
  dark: z.boolean().default(false),
});

export type LogoOverride = z.infer<typeof logoOverrideSchema>;

const MAX_OVERRIDES = 100;

/** Reads the stored list, dropping anything malformed instead of failing the page. */
export function resolveLogoOverrides(value: unknown): LogoOverride[] {
  if (!Array.isArray(value)) return [];
  const out: LogoOverride[] = [];
  for (const item of value.slice(0, MAX_OVERRIDES)) {
    const parsed = logoOverrideSchema.safeParse(item);
    if (parsed.success) out.push(parsed.data);
  }
  return out;
}

/** The override for a company, school or brand name, or undefined. */
export function findLogoOverride(
  overrides: readonly LogoOverride[],
  name: string,
): LogoOverride | undefined {
  const wanted = name.trim().toLowerCase();
  if (!wanted) return undefined;
  return (
    overrides.find((o) => o.name.toLowerCase() === wanted) ??
    overrides.find((o) => wanted.includes(o.name.toLowerCase()))
  );
}

/** Names that get a logo slot in the admin, without repeats (case-insensitive). */
export function logoSlotNames(...groups: readonly string[][]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const name of groups.flat()) {
    const clean = name.trim();
    const key = clean.toLowerCase();
    if (!clean || seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
  }
  return out;
}
