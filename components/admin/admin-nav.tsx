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
    <nav
      aria-label="Admin"
      className="-mx-1 flex md:mx-0 md:flex-col gap-1 overflow-x-auto px-1 pb-0.5 [scrollbar-width:none]"
    >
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
              "shrink-0 whitespace-nowrap rounded-full md:rounded-lg px-3 py-1.5 md:py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-accent/10 transition-colors",
              active &&
                "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
