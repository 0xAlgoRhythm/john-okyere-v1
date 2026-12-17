import "server-only";
import { count, desc, eq } from "drizzle-orm";
import type { EntryValues } from "@/components/admin/entry-form";
import { requireAdmin } from "@/lib/auth/session";
import {
  type CollectionDef,
  type CollectionKey,
  collectionKeys,
} from "@/lib/content/collections";
import { tables } from "@/lib/content/tables";
import { getDb } from "@/lib/db";

export type EntryRow = Record<string, unknown> & {
  id: string;
  slug: string;
  draft: boolean;
};

/** Admin reads: include drafts, always fresh (no cache). */
export async function listEntries(key: CollectionKey): Promise<EntryRow[]> {
  await requireAdmin();
  const db = await getDb();
  const table = tables[key];
  const orderBy =
    "sort" in table
      ? [table.sort, desc(table.updatedAt)]
      : [desc(table.updatedAt)];
  return (await db
    .select()
    .from(table)
    .orderBy(...orderBy)) as EntryRow[];
}

export async function getEntry(
  key: CollectionKey,
  id: string,
): Promise<EntryRow | undefined> {
  const db = await getDb();
  const table = tables[key];
  const [row] = await db.select().from(table).where(eq(table.id, id));
  return row as EntryRow | undefined;
}

export async function countEntries(): Promise<Record<CollectionKey, number>> {
  await requireAdmin();
  await requireAdmin();
  const db = await getDb();
  const counts = await Promise.all(
    collectionKeys.map(async (key) => {
      const [row] = await db.select({ n: count() }).from(tables[key]);
      return [key, row.n] as const;
    }),
  );
  return Object.fromEntries(counts) as Record<CollectionKey, number>;
}

/** DB row → plain strings/booleans for the form. */
export function toFormValues(
  def: CollectionDef,
  row: EntryRow | undefined,
): EntryValues {
  const out: EntryValues = {};
  for (const field of def.fields) {
    const v = row?.[field.name];
    if (field.type === "boolean") out[field.name] = v === true;
    else if (Array.isArray(v)) out[field.name] = v.join("\n");
    else out[field.name] = v === null || v === undefined ? "" : String(v);
  }
  return out;
}

export function isBlobEnabled(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}
