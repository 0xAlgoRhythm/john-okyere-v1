import type { Metadata } from "next";
import Link from "next/link";
import { cardClass } from "@/components/admin/styles";
import { countEntries } from "@/lib/admin/entries";
import { requireAdmin } from "@/lib/auth/session";
import { collectionKeys, collections } from "@/lib/content/collections";

export const metadata: Metadata = { title: "Overview" };

export default async function AdminHome() {
  // Layouts are skipped on client navigation; every page checks the session itself
  await requireAdmin();
  const counts = await countEntries();
  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h1 className="text-heading font-bold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Everything on the site lives here. Changes go live as soon as you
          save.
        </p>
      </header>
      <ul className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {collectionKeys.map((key) => (
          <li key={key}>
            <Link
              href={`/admin/${key}`}
              className={`${cardClass} block hover:border-cyan-500/50 transition-colors`}
            >
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                {collections[key].label}
              </span>
              <span className="block text-2xl font-bold">{counts[key]}</span>
            </Link>
          </li>
        ))}
        <li>
          <Link
            href="/admin/media"
            className={`${cardClass} block hover:border-cyan-500/50 transition-colors`}
          >
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Media
            </span>
            <span className="block text-sm pt-2">
              Upload images, PDFs, video
            </span>
          </Link>
        </li>
        <li>
          <Link
            href="/admin/settings"
            className={`${cardClass} block hover:border-cyan-500/50 transition-colors`}
          >
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Settings
            </span>
            <span className="block text-sm pt-2">
              Name, SEO, social links, résumé, password
            </span>
          </Link>
        </li>
      </ul>
    </div>
  );
}
