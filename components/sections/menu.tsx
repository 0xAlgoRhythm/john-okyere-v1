"use client";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

let _openMenu: (() => void) | null = null;

export function openMenu() {
  _openMenu?.();
}

import {
  Book02Icon,
  File01Icon,
  FileDownloadIcon,
  Folder01Icon,
  Github01Icon,
  GlobalIcon,
  Home01Icon,
  Linkedin01Icon,
  Loading03Icon,
  Mail01Icon,
  NewTwitterIcon,
  TelegramIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Command } from "cmdk";
import {
  rememberLocale,
  useAlternatePath,
} from "@/components/i18n/language-switcher";
import { useI18n } from "@/components/i18n/provider";
import { ThemeToggleIcon } from "@/components/icons";
import { DialogTitle } from "@/components/ui/dialog";
import type { SiteSettings } from "@/lib/content/site-settings";
import { LOCALE_INFO, LOCALES } from "@/lib/i18n/config";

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
  const { t, locale, href: localHref } = useI18n();
  const pathFor = useAlternatePath();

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
    } else {
      const target = localHref(href);
      if (target === pathname) router.replace(target);
      else router.push(target);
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
    for (const path of [
      "/about",
      "/writing",
      "/research",
      "/work",
      "/contact",
    ]) {
      router.prefetch(localHref(path));
    }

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
  }, [mounted, router, localHref]);

  if (!mounted) {
    return null;
  }

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label={t.nav.searchLabel}
    >
      <DialogTitle className="sr-only">{t.nav.searchLabel}</DialogTitle>
      <Command.Input placeholder={t.menu.placeholder} />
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
          {t.menu.empty}
        </Command.Empty>

        <Command.Group heading={t.menu.pages}>
          <Command.Item onSelect={() => navigate("/")}>
            <div className="flex w-full items-center gap-3 text-sm text-foreground">
              <HugeiconsIcon
                icon={Home01Icon}
                size={16}
                strokeWidth={1.8}
                aria-hidden="true"
              />
              <span>{t.nav.home}</span>
            </div>
          </Command.Item>
          <Command.Item onSelect={() => navigate("/about")}>
            <div className="flex w-full items-center gap-3 text-sm text-foreground">
              <HugeiconsIcon
                icon={UserIcon}
                size={16}
                strokeWidth={1.8}
                aria-hidden="true"
              />
              <span>{t.nav.about}</span>
            </div>
          </Command.Item>
          <Command.Item onSelect={() => navigate("/work")}>
            <div className="flex w-full items-center gap-3 text-sm text-foreground">
              <HugeiconsIcon
                icon={Folder01Icon}
                size={16}
                strokeWidth={1.8}
                aria-hidden="true"
              />
              <span>{t.nav.work}</span>
            </div>
          </Command.Item>
          <Command.Item onSelect={() => navigate("/writing")}>
            <div className="flex w-full items-center gap-3 text-sm text-foreground">
              <HugeiconsIcon
                icon={File01Icon}
                size={16}
                strokeWidth={1.8}
                aria-hidden="true"
              />
              <span>{t.nav.writing}</span>
            </div>
          </Command.Item>
          <Command.Item onSelect={() => navigate("/research")}>
            <div className="flex w-full items-center gap-3 text-sm text-foreground">
              <HugeiconsIcon
                icon={Book02Icon}
                size={16}
                strokeWidth={1.8}
                aria-hidden="true"
              />
              <span>{t.nav.research}</span>
            </div>
          </Command.Item>
          <Command.Item onSelect={() => navigate("/contact")}>
            <div className="flex w-full items-center gap-3 text-sm text-foreground">
              <HugeiconsIcon
                icon={Mail01Icon}
                size={16}
                strokeWidth={1.8}
                aria-hidden="true"
              />
              <span>{t.nav.contact}</span>
            </div>
          </Command.Item>
        </Command.Group>

        <Command.Group heading={t.menu.actions}>
          {links.resume && (
            <Command.Item onSelect={() => navigate(links.resume)}>
              <div className="flex w-full items-center gap-3 text-sm text-foreground">
                <HugeiconsIcon
                  icon={FileDownloadIcon}
                  size={16}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <span>{t.menu.downloadResume}</span>
              </div>
            </Command.Item>
          )}
          <Command.Item onSelect={toggleTheme}>
            <div className="flex w-full items-center gap-3 text-sm text-foreground">
              <ThemeToggleIcon className="size-4" />
              <span>
                {theme === "dark" ? t.menu.switchToLight : t.menu.switchToDark}
              </span>
            </div>
          </Command.Item>
        </Command.Group>

        <Command.Group heading={t.menu.languages}>
          {LOCALES.filter((code) => code !== locale).map((code) => (
            <Command.Item
              key={code}
              value={`${LOCALE_INFO[code].name} language idioma`}
              onSelect={() => {
                rememberLocale(code);
                setOpen(false);
                router.push(pathFor(code));
              }}
            >
              <div
                className="flex w-full items-center gap-3 text-sm text-foreground"
                lang={LOCALE_INFO[code].htmlLang}
              >
                <HugeiconsIcon
                  icon={GlobalIcon}
                  size={16}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <span>{LOCALE_INFO[code].name}</span>
              </div>
            </Command.Item>
          ))}
        </Command.Group>

        <Command.Group heading={t.menu.elsewhere}>
          {links.github && (
            <Command.Item onSelect={() => navigate(links.github)}>
              <div className="flex w-full items-center gap-3 text-sm text-foreground">
                <HugeiconsIcon
                  icon={Github01Icon}
                  size={16}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <span>GitHub</span>
              </div>
            </Command.Item>
          )}
          {links.linkedin && (
            <Command.Item onSelect={() => navigate(links.linkedin)}>
              <div className="flex w-full items-center gap-3 text-sm text-foreground">
                <HugeiconsIcon
                  icon={Linkedin01Icon}
                  size={16}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <span>LinkedIn</span>
              </div>
            </Command.Item>
          )}
          {links.twitter && (
            <Command.Item onSelect={() => navigate(links.twitter)}>
              <div className="flex w-full items-center gap-3 text-sm text-foreground">
                <HugeiconsIcon
                  icon={NewTwitterIcon}
                  size={16}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <span>X (Twitter)</span>
              </div>
            </Command.Item>
          )}
          {links.telegram && (
            <Command.Item onSelect={() => navigate(links.telegram)}>
              <div className="flex w-full items-center gap-3 text-sm text-foreground">
                <HugeiconsIcon
                  icon={TelegramIcon}
                  size={16}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <span>Telegram</span>
              </div>
            </Command.Item>
          )}
          {links.email && (
            <Command.Item onSelect={() => navigate(links.email)}>
              <div className="flex w-full items-center gap-3 text-sm text-foreground">
                <HugeiconsIcon
                  icon={Mail01Icon}
                  size={16}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <span>{t.menu.email}</span>
              </div>
            </Command.Item>
          )}
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}
