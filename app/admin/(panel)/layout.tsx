import Link from "next/link";
import type React from "react";
import { logout } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/admin-nav";
import { AdminThemeToggle } from "@/components/admin/admin-theme-toggle";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth/session";
import { collectionKeys, collections } from "@/lib/content/collections";
import { readMaintenance } from "@/lib/maintenance";

// Saves translate into Portuguese and Spanish in the background (after()); give that time to finish
export const maxDuration = 300;

// Admin pages always read fresh data and depend on the session cookie
export const dynamic = "force-dynamic";

const NAV = [
  { href: "/admin", label: "Overview" },
  ...collectionKeys.map((k) => ({
    href: `/admin/${k}`,
    label: collections[k].label,
  })),
  { href: "/admin/about", label: "About page" },
  { href: "/admin/translations", label: "Translations" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/bookings", label: "Bookings" },
  { href: "/admin/logos", label: "Logos" },
  { href: "/admin/media", label: "Media" },
  { href: "/admin/settings", label: "Settings" },
];

export default async function PanelLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [admin, maintenance] = await Promise.all([
    requireAdmin(),
    readMaintenance(),
  ]);
  return (
    <div className="mx-auto max-w-6xl md:flex min-h-screen">
      {/* Sticky on every screen: a compact top bar on phones, a sidebar from md up */}
      <aside className="sticky top-0 z-40 md:w-56 shrink-0 border-b md:border-b-0 md:border-r border-border/60 bg-background/95 backdrop-blur-xl px-3 py-2 md:p-4 space-y-2 md:space-y-4 md:h-screen md:overflow-y-auto">
        <div className="flex items-center justify-between gap-2 md:block md:space-y-1">
          <Link
            href="/admin"
            className="font-display text-base md:text-lg tracking-tight"
          >
            John Okyere <span className="text-muted-foreground">Admin</span>
          </Link>
          <div className="flex items-center gap-1 md:hidden">
            <AdminThemeToggle className="size-8" />
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="h-8 px-2.5 text-xs"
            >
              <a href="/" target="_blank" rel="noopener noreferrer">
                View site
              </a>
            </Button>
            <form action={logout}>
              <Button
                type="submit"
                variant="ghost"
                size="sm"
                className="h-8 px-2.5 text-xs"
              >
                Sign out
              </Button>
            </form>
          </div>
          <p
            className="hidden md:block truncate text-xs text-muted-foreground"
            title={admin.email}
          >
            {admin.email} · {admin.role === "owner" ? "Owner" : "Manager"}
          </p>
        </div>
        {maintenance?.enabled && (
          <Link
            href="/admin/settings#maintenance"
            className="block rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-1.5 md:py-2 text-xs text-destructive"
          >
            Maintenance mode is on. Visitors see the back soon page.
          </Link>
        )}
        <AdminNav
          items={
            admin.role === "owner"
              ? [...NAV, { href: "/admin/users", label: "Users" }]
              : NAV
          }
        />
        <div className="hidden md:flex md:flex-col gap-2 pt-2 md:border-t border-border/40">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Theme</span>
            <AdminThemeToggle />
          </div>
          <Button asChild variant="outline" size="sm">
            <a href="/" target="_blank" rel="noopener noreferrer">
              View site
            </a>
          </Button>
          <form action={logout}>
            <Button type="submit" variant="ghost" size="sm" className="w-full">
              Sign out
            </Button>
          </form>
        </div>
      </aside>
      <main className="flex-1 min-w-0 p-4 sm:p-8">{children}</main>
    </div>
  );
}
