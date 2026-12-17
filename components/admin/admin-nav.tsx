"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
}

interface AdminNavProps {
  items: NavItem[];
}

export function AdminNav({ items }: AdminNavProps) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="flex md:flex-col gap-1 overflow-x-auto">
      {items.map((item) => {
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "whitespace-nowrap px-3 py-2 font-mono text-[11px] uppercase tracking-widest text-muted-foreground hover:text-foreground hover:bg-accent/10 transition-colors",
              active && "text-cyan-500 bg-cyan-500/5",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
