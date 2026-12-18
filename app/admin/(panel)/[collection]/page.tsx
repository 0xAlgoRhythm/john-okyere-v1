import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { listEntries } from "@/lib/admin/entries";
import { requireAdmin } from "@/lib/auth/session";
import { collections, isCollectionKey } from "@/lib/content/collections";

interface Props {
  params: Promise<{ collection: string }>;
  searchParams: Promise<{ deleted?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { collection } = await params;
  return {
    title: isCollectionKey(collection)
      ? collections[collection].label
      : "Not found",
  };
}

function display(value: unknown): string {
  if (typeof value === "boolean") return value ? "yes" : "";
  if (value === null || value === undefined) return "";
  return String(value);
}

export default async function CollectionPage({ params, searchParams }: Props) {
  // Layouts are skipped on client navigation; every page checks the session itself
  await requireAdmin();
  const { collection } = await params;
  if (!isCollectionKey(collection)) notFound();
  const def = collections[collection];
  const [rows, { deleted }] = await Promise.all([
    listEntries(collection),
    searchParams,
  ]);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-light tracking-tight">
            {def.label}
          </h1>
          <p className="text-sm text-muted-foreground">{rows.length} entries</p>
        </div>
        <Button asChild>
          <Link href={`/admin/${collection}/new`}>New {def.singular}</Link>
        </Button>
      </header>
      {deleted && (
        <p
          role="status"
          className="rounded-xl border border-border border-sea/40 bg-sea/10 px-4 py-3 text-sm text-foreground"
        >
          Deleted.
        </p>
      )}
      <div className="rounded-xl border border-border overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-raised text-left text-sm text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-normal">
                {def.fields.find((f) => f.name === def.titleField)?.label}
              </th>
              {def.listFields.map((f) => (
                <th key={f} className="px-4 py-3 font-normal">
                  {def.fields
                    .find((x) => x.name === f)
                    ?.label.replace(/\s*\(.*\)/, "") ?? f}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.id}
                className="border-t border-border/30 hover:bg-accent/5"
              >
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/${collection}/${row.id}`}
                    className="font-medium hover:text-sea"
                  >
                    {display(row[def.titleField]) || row.slug}
                  </Link>
                  <span className="block text-xs text-muted-foreground">
                    {row.slug}
                  </span>
                </td>
                {def.listFields.map((f) => (
                  <td key={f} className="px-4 py-3 text-muted-foreground">
                    {f === "draft" && row.draft ? (
                      <span className="text-amber-500">draft</span>
                    ) : (
                      display(row[f])
                    )}
                  </td>
                ))}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={def.listFields.length + 1}
                  className="px-4 py-8 text-center text-muted-foreground"
                >
                  Nothing here yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
