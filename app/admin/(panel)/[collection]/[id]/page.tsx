import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteEntry, saveEntry } from "@/app/admin/actions";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { EntryForm } from "@/components/admin/entry-form";
import { cardClass } from "@/components/admin/styles";
import { Button } from "@/components/ui/button";
import { getEntry, isBlobEnabled, toFormValues } from "@/lib/admin/entries";
import { UUID_PATTERN } from "@/lib/admin/form-state";
import { requireAdmin } from "@/lib/auth/session";
import { collections, isCollectionKey } from "@/lib/content/collections";

interface Props {
  params: Promise<{ collection: string; id: string }>;
  searchParams: Promise<{ saved?: string }>;
}

export const metadata: Metadata = { title: "Edit" };

export default async function EditEntryPage({ params, searchParams }: Props) {
  // Layouts are skipped on client navigation; every page checks the session itself
  await requireAdmin();
  const { collection, id } = await params;
  if (!isCollectionKey(collection) || !UUID_PATTERN.test(id)) notFound();
  const def = collections[collection];
  const [row, { saved }] = await Promise.all([
    getEntry(collection, id),
    searchParams,
  ]);
  if (!row) notFound();
  const title = String(row[def.titleField] ?? row.slug);

  return (
    <div className="space-y-6 max-w-3xl">
      <Link
        href={`/admin/${collection}`}
        className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground hover:text-foreground"
      >
        ← {def.label}
      </Link>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-heading font-bold">{title}</h1>
          {row.draft && (
            <p className="text-sm text-amber-500">
              Draft: hidden from the public site.
            </p>
          )}
        </div>
        <div className="flex gap-2">
          {def.publicPath && !row.draft && (
            <Button asChild variant="outline">
              <a
                href={def.publicPath(row.slug)}
                target="_blank"
                rel="noopener noreferrer"
              >
                View on site
              </a>
            </Button>
          )}
          <ConfirmDelete
            action={deleteEntry.bind(null, collection, id)}
            what={`"${title}"`}
          />
        </div>
      </header>
      {saved && (
        <p
          role="status"
          className="bezel border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-500"
        >
          Saved. The live site is updated.
        </p>
      )}
      <div className={cardClass}>
        <EntryForm
          key={String(row.updatedAt)}
          fields={def.fields}
          titleField={def.titleField}
          values={toFormValues(def, row)}
          isNew={false}
          blobEnabled={isBlobEnabled()}
          action={saveEntry.bind(null, collection, id)}
        />
      </div>
    </div>
  );
}
