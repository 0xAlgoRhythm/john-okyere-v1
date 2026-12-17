/**
 * Applies SQL migrations in ./drizzle to the database in DATABASE_URL
 * (or local PGlite when unset). Usage: pnpm db:migrate
 */
import { createDb } from "@/lib/db/client";

async function main(): Promise<void> {
  const url = process.env.DATABASE_URL;
  const db = await createDb(url);
  if (!url || url.startsWith("pglite://")) {
    const { migrate } = await import("drizzle-orm/pglite/migrator");
    // biome-ignore lint/suspicious/noExplicitAny: migrator is driver-specific; createDb returns the shared PgDatabase type
    await migrate(db as any, { migrationsFolder: "./drizzle" });
  } else {
    const { migrate } = await import("drizzle-orm/postgres-js/migrator");
    // biome-ignore lint/suspicious/noExplicitAny: see above
    await migrate(db as any, { migrationsFolder: "./drizzle" });
  }
  process.stdout.write("Migrations applied.\n");
  process.exit(0);
}

main().catch((error: unknown) => {
  process.stderr.write(
    `Migration failed: ${error instanceof Error ? error.message : String(error)}\n`,
  );
  process.exit(1);
});
