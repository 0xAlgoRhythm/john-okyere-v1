import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "@/lib/db/schema";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

export const DEFAULT_LOCAL_DB = "pglite://./.data/pglite";

/**
 * Creates a Drizzle client.
 *
 * - `postgres://` / `postgresql://` → real Postgres (Neon in production). Use the
 *   Neon *pooled* connection string; prepared statements are off for the pooler.
 * - `pglite://<dir>` → embedded Postgres (WASM) stored on disk, for local dev only.
 * - unset → embedded Postgres in `.data/pglite` outside production; error in production.
 *
 * Shared by the Next.js app and the CLI scripts, so it must not import "server-only".
 */
export async function createDb(databaseUrl: string | undefined): Promise<Db> {
  const url = databaseUrl?.trim() || defaultUrl();

  if (url.startsWith("pglite://")) {
    const dataDir = url.slice("pglite://".length);
    const { mkdir } = await import("node:fs/promises");
    await mkdir(dataDir, { recursive: true });
    const { PGlite } = await import("@electric-sql/pglite");
    const { drizzle } = await import("drizzle-orm/pglite");
    return drizzle(new PGlite(dataDir), { schema }) as unknown as Db;
  }

  if (url.startsWith("postgres://") || url.startsWith("postgresql://")) {
    const { default: postgres } = await import("postgres");
    const { drizzle } = await import("drizzle-orm/postgres-js");
    const client = postgres(url, { prepare: false, max: 5 });
    return drizzle(client, { schema }) as unknown as Db;
  }

  throw new Error(
    "DATABASE_URL must start with postgres://, postgresql:// or pglite://",
  );
}

function defaultUrl(): string {
  if (process.env.NODE_ENV === "production" && !process.env.ALLOW_LOCAL_DB) {
    throw new Error(
      "DATABASE_URL is not set. Add your Neon connection string in Vercel.",
    );
  }
  return DEFAULT_LOCAL_DB;
}
