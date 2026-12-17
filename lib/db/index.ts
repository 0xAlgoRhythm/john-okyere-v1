import "server-only";
import { createDb, type Db } from "@/lib/db/client";
import * as schema from "@/lib/db/schema";

// Kept on globalThis, not in module scope: Next.js can evaluate this module more
// than once per process (separate server bundles, hot reload). Two embedded PGlite
// instances on one data folder corrupt it, and two Postgres pools waste connections.
const store = globalThis as typeof globalThis & {
  __portfolioDb?: Promise<Db>;
};

/**
 * Returns the shared database client for this server process.
 * The connection is created lazily on first use.
 */
export function getDb(): Promise<Db> {
  if (!store.__portfolioDb) {
    store.__portfolioDb = createDb(process.env.DATABASE_URL).catch(
      (error: unknown) => {
        store.__portfolioDb = undefined;
        throw error;
      },
    );
  }
  return store.__portfolioDb;
}

export { schema };
