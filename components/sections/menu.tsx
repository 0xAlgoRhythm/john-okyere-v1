"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useTheme } from "next-themes";

let _openMenu: (() => void) | null = null;

export function openMenu() {
  _openMenu?.();
}
import { Command } from "cmdk";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Home01Icon,
  File01Icon,
  Folder01Icon,
  FileDownloadIcon,
  Mail01Icon,
  NewTwitterIcon,
  Loading03Icon,
  Github01Icon,
  Linkedin01Icon,
  TelegramIcon,
  Book02Icon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { ThemeToggleIcon } from "@/components/icons";
import type { SiteSettings } from "@/lib/content/site-settings";
import {
  DialogTitle,
} from "@/components/ui/dialog";

interface MenuProps {
  links: SiteSettings["links"];
}

export function Menu({ links }: MenuProps) {
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const navigate = async (href: string) => {
    if (!href) return;
    setLoading(true);

    if (href.includes("mailto:")) {
      window.location.href = href;
    } else if (href.includes("//")) {
      window.open(href, "_blank", "noopener,noreferrer");
    } else if (href === pathname) {
      router.replace(href);
    } else {
      router.push(href);
    }

    setLoading(false);
    setOpen(false);
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
    setOpen(false);
  };

  useEffect(() => {
    _openMenu = () => setOpen(true);
    return () => {
      _openMenu = null;
    };
  }, []);

  useEffect(() => {
    if (!mounted) return;

    // Prefetch routes
    router.prefetch("/about");
    router.prefetch("/writing");
    router.prefetch("/research");
    router.prefetch("/work");
    router.prefetch("/contact");

    // Toggle the menu when ⌘K or Ctrl+K is pressed
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => {
      document.removeEventListener("keydown", down);
    };
  }, [mounted, router]);

  if (!mounted) {
    return null;
  }

  return (
    <>
      <Command.Dialog open={open} onOpenChange={setOpen} label="Search the site">
        <DialogTitle className="sr-only">Search the site</DialogTitle>
        <Command.Input placeholder="Search pages and links…" />
        <Command.List className="scrollbar-hide">
          {loading && (
            <Command.Loading>
              <div className="flex items-center justify-center p-8">
                <HugeiconsIcon
                  icon={Loading03Icon}
                  size={24}
                  strokeWidth={1.5}
                  className="animate-spin text-sea"
                />
              </div>
            </Command.Loading>
          )}

          <Command.Empty className="py-12 text-center text-sm text-muted-foreground">
            Nothing matches that. Try “work” or “contact”.
          </Command.Empty>

          <Command.Group heading="Pages">
            <Command.Item onSelect={() => navigate("/")}>
              <div className="flex w-full items-center gap-3 text-sm text-foreground">
                <HugeiconsIcon icon={Home01Icon} size={16} strokeWidth={1.8} aria-hidden="true" />
                <span>Home</span>
              </div>
            </Command.Item>
            <Command.Item onSelect={() => navigate("/about")}>
              <div className="flex w-full items-center gap-3 text-sm text-foreground">
                <HugeiconsIcon icon={UserIcon} size={16} strokeWidth={1.8} aria-hidden="true" />
                <span>About</span>
              </div>
            </Command.Item>
            <Command.Item onSelect={() => navigate("/work")}>
              <div className="flex w-full items-center gap-3 text-sm text-foreground">
                <HugeiconsIcon icon={Folder01Icon} size={16} strokeWidth={1.8} aria-hidden="true" />
                <span>Work</span>
              </div>
            </Command.Item>
            <Command.Item onSelect={() => navigate("/writing")}>
              <div className="flex w-full items-center gap-3 text-sm text-foreground">
                <HugeiconsIcon icon={File01Icon} size={16} strokeWidth={1.8} aria-hidden="true" />
                <span>Writing</span>
              </div>
            </Command.Item>
            <Command.Item onSelect={() => navigate("/research")}>
              <div className="flex w-full items-center gap-3 text-sm text-foreground">
                <HugeiconsIcon icon={Book02Icon} size={16} strokeWidth={1.8} aria-hidden="true" />
                <span>Research</span>
              </div>
            </Command.Item>
            <Command.Item onSelect={() => navigate("/contact")}>
              <div className="flex w-full items-center gap-3 text-sm text-foreground">
                <HugeiconsIcon icon={Mail01Icon} size={16} strokeWidth={1.8} aria-hidden="true" />
                <span>Contact</span>
              </div>
            </Command.Item>
          </Command.Group>

          <Command.Group heading="Actions">
            {links.resume && (
            <Command.Item onSelect={() => navigate(links.resume)}>
              <div className="flex w-full items-center gap-3 text-sm text-foreground">
                <HugeiconsIcon icon={FileDownloadIcon} size={16} strokeWidth={1.8} aria-hidden="true" />
                <span>Download résumé</span>
              </div>
            </Command.Item>
            )}
            <Command.Item onSelect={toggleTheme}>
              <div className="flex w-full items-center gap-3 text-sm text-foreground">
                <ThemeToggleIcon className="size-4" />
                <span>Switch to {theme === "dark" ? "light" : "dark"} mode</span>
              </div>
            </Command.Item>
          </Command.Group>

          <Command.Group heading="Elsewhere">
            {links.github && (
            <Command.Item onSelect={() => navigate(links.github)}>
              <div className="flex w-full items-center gap-3 text-sm text-foreground">
                <HugeiconsIcon icon={Github01Icon} size={16} strokeWidth={1.8} aria-hidden="true" />
                <span>GitHub</span>
              </div>
            </Command.Item>
            )}
            {links.linkedin && (
            <Command.Item onSelect={() => navigate(links.linkedin)}>
              <div className="flex w-full items-center gap-3 text-sm text-foreground">
                <HugeiconsIcon icon={Linkedin01Icon} size={16} strokeWidth={1.8} aria-hidden="true" />
                <span>LinkedIn</span>
              </div>
            </Command.Item>
            )}
            {links.twitter && (
            <Command.Item onSelect={() => navigate(links.twitter)}>
              <div className="flex w-full items-center gap-3 text-sm text-foreground">
                <HugeiconsIcon icon={NewTwitterIcon} size={16} strokeWidth={1.8} aria-hidden="true" />
                <span>X (Twitter)</span>
              </div>
            </Command.Item>
            )}
            {links.telegram && (
            <Command.Item onSelect={() => navigate(links.telegram)}>
              <div className="flex w-full items-center gap-3 text-sm text-foreground">
                <HugeiconsIcon icon={TelegramIcon} size={16} strokeWidth={1.8} aria-hidden="true" />
                <span>Telegram</span>
              </div>
            </Command.Item>
            )}
            {links.email && (
            <Command.Item onSelect={() => navigate(links.email)}>
              <div className="flex w-full items-center gap-3 text-sm text-foreground">
                <HugeiconsIcon icon={Mail01Icon} size={16} strokeWidth={1.8} aria-hidden="true" />
                <span>Email</span>
              </div>
            </Command.Item>
            )}
          </Command.Group>
        </Command.List>
      </Command.Dialog>
    </>
  );
}
