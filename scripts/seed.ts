/**
 * One-off import of the existing MDX content (content/**) and highlights into
 * the database. Entries whose slug already exists are skipped, so it is safe
 * to re-run and never overwrites edits made in the dashboard.
 * Usage: pnpm db:seed
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import {
  type CollectionDef,
  collections,
  entrySchema,
} from "@/lib/content/collections";
import { tables } from "@/lib/content/tables";
import { createDb } from "@/lib/db/client";

/** Featured projects were hard-coded in selected-work.tsx and app/work/page.tsx */
const FEATURED_WORK = new Set(["credaxis", "sui-copilot", "orbital-protocol"]);

interface HighlightSeed {
  title: string;
  image: string;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

async function loadMdx(def: CollectionDef): Promise<Record<string, unknown>[]> {
  const dir = path.join("content", def.sourceDir ?? "");
  const files = (await readdir(dir)).filter((f) => f.endsWith(".mdx")).sort();
  return Promise.all(
    files.map(async (file) => {
      const { data, content } = matter(
        await readFile(path.join(dir, file), "utf8"),
      );
      const slug = file.replace(/\.mdx$/, "").toLowerCase();
      // YAML turns unquoted dates into Date objects; the schema stores them as YYYY-MM-DD text
      const normalized = Object.fromEntries(
        Object.entries(data).map(([k, v]) => [
          k,
          v instanceof Date ? v.toISOString().slice(0, 10) : v,
        ]),
      );
      // Old frontmatter has a few bare domains ("devconnect.org"); the dashboard requires a scheme
      for (const field of def.fields) {
        const v = normalized[field.name];
        if (
          field.type === "url" &&
          typeof v === "string" &&
          /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/|$)/i.test(v)
        ) {
          normalized[field.name] = `https://${v}`;
        }
      }
      const entry: Record<string, unknown> = { ...normalized, slug };
      if (def.fields.some((f) => f.name === "body"))
        entry.body = content.trim();
      if (def.key === "works") entry.featured = FEATURED_WORK.has(slug);
      return entry;
    }),
  );
}

async function loadHighlights(): Promise<Record<string, unknown>[]> {
  const items = JSON.parse(
    await readFile("content/highlights.json", "utf8"),
  ) as HighlightSeed[];
  const seen = new Set<string>();
  return items.map((item, index) => {
    let slug = slugify(item.title) || `highlight-${index}`;
    while (seen.has(slug)) slug = `${slug}-${index}`;
    seen.add(slug);
    return { ...item, slug, sort: index };
  });
}

async function main(): Promise<void> {
  const db = await createDb(process.env.DATABASE_URL);

  for (const def of Object.values(collections)) {
    const raw =
      def.key === "highlights" ? await loadHighlights() : await loadMdx(def);
    const schema = entrySchema(def);
    const table = tables[def.key];
    let inserted = 0;
    for (const entry of raw) {
      const parsed = schema.safeParse(entry);
      if (!parsed.success) {
        process.stderr.write(
          `  ! ${def.key}/${String(entry.slug)}: ${parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}\n`,
        );
        continue;
      }
      // Row shape was validated by entrySchema(def); `tables[key]` is a union, so TS cannot narrow it
      const rows = await db
        .insert(table)
        .values(parsed.data as never)
        .onConflictDoNothing()
        .returning({ slug: table.slug });
      inserted += rows.length;
    }
    process.stdout.write(
      `${def.key}: ${inserted} imported, ${raw.length - inserted} skipped\n`,
    );
  }
  process.exit(0);
}

main().catch((error: unknown) => {
  process.stderr.write(
    `Seed failed: ${error instanceof Error ? error.stack : String(error)}\n`,
  );
  process.exit(1);
});
