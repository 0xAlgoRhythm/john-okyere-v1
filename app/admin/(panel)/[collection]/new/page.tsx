import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { saveEntry } from "@/app/admin/actions";
import { EntryForm } from "@/components/admin/entry-form";
import { cardClass } from "@/components/admin/styles";
import { isBlobEnabled, toFormValues } from "@/lib/admin/entries";
import { requireAdmin } from "@/lib/auth/session";
import { collections, isCollectionKey } from "@/lib/content/collections";

// Saves translate into Portuguese and Spanish in the background (after()); give that time to finish
export const maxDuration = 300;

interface Props {
  params: Promise<{ collection: string }>;
}

export const metadata: Metadata = { title: "New entry" };

export default async function NewEntryPage({ params }: Props) {
  // Layouts are skipped on client navigation; every page checks the session itself
  await requireAdmin();
  const { collection } = await params;
  if (!isCollectionKey(collection)) notFound();
  const def = collections[collection];
  return (
    <div className="space-y-6 max-w-3xl">
      <Link
        href={`/admin/${collection}`}
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        ← {def.label}
      </Link>
      <h1 className="font-display text-4xl font-light tracking-tight">
        New {def.singular}
      </h1>
      <div className={cardClass}>
        <EntryForm
          fields={def.fields}
          titleField={def.titleField}
          values={toFormValues(def, undefined)}
          isNew
          blobEnabled={isBlobEnabled()}
          action={saveEntry.bind(null, collection, null)}
        />
      </div>
    </div>
  );
}
