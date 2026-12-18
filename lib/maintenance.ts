import { inArray } from "drizzle-orm";
import { z } from "zod";
import {
  resolveSiteSettings,
  SITE_SETTINGS_KEY,
} from "@/lib/content/site-settings";
import { getDb } from "@/lib/db";
import { settings } from "@/lib/db/schema";

/**
 * Maintenance mode: one settings row, switched from /admin/settings.
 * proxy.ts reads it on every public request through a short in-memory cache,
 * so a switch reaches every server within MAINTENANCE_CACHE_MS.
 */
export const MAINTENANCE_KEY = "maintenance";
export const MAINTENANCE_CACHE_MS = 10_000;

export const maintenanceSchema = z.object({
  enabled: z.boolean().default(false),
  /** Optional note shown under the standard text (any language). */
  message: z.string().trim().max(300).default(""),
});
export type Maintenance = z.infer<typeof maintenanceSchema>;

export function resolveMaintenance(value: unknown): Maintenance {
  const parsed = maintenanceSchema.safeParse(value ?? {});
  return parsed.success ? parsed.data : { enabled: false, message: "" };
}

export interface MaintenanceState extends Maintenance {
  name: string;
  email: string;
}

const store = globalThis as typeof globalThis & {
  __maintenance?: { at: number; value: Promise<MaintenanceState | null> };
};

async function load(): Promise<MaintenanceState | null> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(settings)
    .where(inArray(settings.key, [MAINTENANCE_KEY, SITE_SETTINGS_KEY]));
  const byKey = new Map(rows.map((r) => [r.key, r.value]));
  const site = resolveSiteSettings(byKey.get(SITE_SETTINGS_KEY));
  const email = site.links.email.startsWith("mailto:")
    ? site.links.email.slice("mailto:".length)
    : "";
  return {
    ...resolveMaintenance(byKey.get(MAINTENANCE_KEY)),
    name: site.name,
    email,
  };
}

/**
 * Current maintenance state, at most MAINTENANCE_CACHE_MS old.
 * Fails open: if the database cannot be read, the site is served as usual (null).
 */
export function readMaintenance(): Promise<MaintenanceState | null> {
  const now = Date.now();
  const hit = store.__maintenance;
  if (hit && now - hit.at < MAINTENANCE_CACHE_MS) return hit.value;
  const value = load().catch((error: unknown) => {
    console.warn(
      "Maintenance check skipped:",
      error instanceof Error ? error.message : error,
    );
    return null;
  });
  store.__maintenance = { at: now, value };
  return value;
}

/** Called after the admin switches it, so this server sees the change at once. */
export function forgetMaintenance(): void {
  store.__maintenance = undefined;
}
