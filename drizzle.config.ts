import { defineConfig } from "drizzle-kit";

// Only used to generate SQL migrations from lib/db/schema.ts (`pnpm db:generate`).
// Migrations are applied by scripts/migrate.ts, which works for Neon and local PGlite.
export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
});
