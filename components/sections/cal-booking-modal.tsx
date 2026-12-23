"use client";

/**
 * Cal.com booking, using the official public iframe embed (no API keys).
 * `CalEmbed` is the calendar itself; `CalBookingModal` shows it in a dialog.
 */

import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as Dialog from "@radix-ui/react-dialog";
import { Slot } from "@radix-ui/react-slot";
import { useTheme } from "next-themes";
import type React from "react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
} from "react";
import { useI18n } from "@/components/i18n/provider";
import { fill } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

/** Turns a public booking link (Settings → Links → Cal) into Cal.com's inline embed URL. */
export function toEmbedUrl(
  calUrl: string,
  theme: "light" | "dark",
): string | null {
  try {
    const url = new URL(calUrl);
    if (url.protocol !== "https:" || !/(^|\.)cal\.com$/.test(url.hostname))
      return null;
    url.search = new URLSearchParams({
      embed: "true",
      embedType: "inline",
      theme,
      layout: "month_view",
    }).toString();
    return url.toString();
  } catch {
    return null;
  }
}

/** "https://cal.com/you/15m" → "15 min", used as a small label. */
export function callLength(calUrl: string): string | null {
  const match = /\/(\d{1,3})m(?:in)?\/?$/.exec(calUrl);
  return match ? `${match[1]} min` : null;
}

/** "https://cal.com/you/15m" → "you/15m", the form Cal's embed script expects. */
function calLinkFrom(calUrl: string): string | null {
  try {
    const url = new URL(calUrl);
    if (url.protocol !== "https:" || !/(^|\.)cal\.com$/.test(url.hostname))
      return null;
    const path = url.pathname.replace(/^\/+|\/+$/g, "");
    return path || null;
  } catch {
    return null;
  }
}

type CalApi = ((...args: unknown[]) => void) & {
  loaded?: boolean;
  ns: Record<string, (...args: unknown[]) => void>;
  q: unknown[];
};

declare global {
  interface Window {
    Cal?: CalApi;
  }
}

/** Cal.com's official loader snippet: queues calls until embed.js has loaded. */
function ensureCal(): CalApi {
  const w = window;
  if (!w.Cal) {
    const push = (api: { q: unknown[] }, args: unknown) => api.q.push(args);
    const cal = function (this: unknown, ...args: unknown[]) {
      const self = w.Cal as CalApi;
      if (!self.loaded) {
        self.ns = {};
        self.q = self.q || [];
        const script = document.createElement("script");
        script.src = "https://app.cal.com/embed/embed.js";
        script.async = true;
        document.head.appendChild(script);
        self.loaded = true;
      }
      if (args[0] === "init") {
        const api = Object.assign((...inner: unknown[]) => push(api, inner), {
          q: [] as unknown[],
        });
        const namespace = args[1];
        if (typeof namespace === "string") {
          self.ns[namespace] = self.ns[namespace] || api;
          push(self.ns[namespace] as unknown as { q: unknown[] }, args);
          push(self, ["initNamespace", namespace]);
        } else push(self, args);
        return;
      }
      push(self, args);
    } as CalApi;
    cal.q = [];
    cal.ns = {};
    w.Cal = cal;
  }
  return w.Cal;
}

interface CalEmbedProps {
  calUrl: string;
  name: string;
  className?: string;
  /** Hide Cal's own event name/duration panel when the page already shows it */
  hideDetails?: boolean;
}

/** The Cal.com calendar inline, matched to the site's light or dark theme. Client-only. */
export function CalEmbed({
  calUrl,
  name,
  className,
  hideDetails = false,
}: CalEmbedProps): React.JSX.Element {
  const { t } = useI18n();
  const { resolvedTheme } = useTheme();
  const reactId = useId();
  const namespace = `cal${reactId.replace(/[^a-zA-Z0-9]/g, "")}`;
  const [ready, setReady] = useState(false);
  const calLink = calLinkFrom(calUrl);
  const theme = resolvedTheme === "dark" ? "dark" : "light";
  const themeRef = useRef(theme);
  themeRef.current = theme;
  const wrapRef = useRef<HTMLDivElement>(null);
  // Cal.com's script and iframe are heavy: load them once the calendar is near the screen and the browser is idle, not while the page is still loading
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || active) return;
    if (!("IntersectionObserver" in window)) {
      setActive(true);
      return;
    }
    let idle = 0;
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        const go = (): void => setActive(true);
        if (typeof window.requestIdleCallback === "function")
          idle = window.requestIdleCallback(go, { timeout: 1500 });
        else timer = window.setTimeout(go, 200);
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (idle) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
    };
  }, [active]);

  useEffect(() => {
    if (!calLink || !active) return;
    const Cal = ensureCal();
    Cal("init", namespace, { origin: "https://cal.com" });
    const api = Cal.ns[namespace];
    api("inline", {
      elementOrSelector: `#${namespace}`,
      calLink,
      config: { layout: "month_view", theme: themeRef.current },
    });
    api("ui", {
      theme: themeRef.current,
      layout: "month_view",
      // The page around the calendar already says what the call is; give the dates the room
      hideEventTypeDetails: hideDetails,
    });
    api("on", { action: "linkReady", callback: () => setReady(true) });
    // If the ready event never arrives, stop showing the placeholder anyway
    const fallback = window.setTimeout(() => setReady(true), 8000);
    return () => window.clearTimeout(fallback);
  }, [calLink, namespace, hideDetails, active]);

  useEffect(() => {
    if (!active) return;
    window.Cal?.ns[namespace]?.("ui", { theme });
  }, [theme, namespace, active]);

  if (!calLink) {
    return (
      <div
        className={cn(
          "flex items-center justify-center rounded-2xl bg-card p-6 text-center",
          className,
        )}
      >
        <a
          href={calUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-4"
        >
          {t.contact.calendar.openBookingPage}
        </a>
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      className={cn("relative overflow-hidden rounded-2xl bg-card", className)}
    >
      {!ready && (
        <div
          className="absolute inset-0 flex flex-col gap-3 p-6"
          aria-hidden="true"
        >
          <div className="h-5 w-40 animate-pulse rounded-full bg-raised" />
          <div className="grid flex-1 grid-cols-7 gap-2">
            {Array.from({ length: 35 }, (_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static placeholder cells
              <div key={i} className="animate-pulse rounded-lg bg-raised/70" />
            ))}
          </div>
        </div>
      )}
      <section
        id={namespace}
        aria-label={fill(t.contact.calendar.label, { name })}
        className="size-full overflow-auto"
      />
    </div>
  );
}

interface CalBookingModalProps {
  trigger: React.ReactNode;
  /** Public Cal.com booking link, e.g. https://cal.com/you/15m */
  calUrl: string;
  name: string;
}

export function CalBookingModal({
  trigger,
  calUrl,
  name,
}: CalBookingModalProps): React.JSX.Element {
  const [open, setOpen] = useState(false);
  const [, startTransition] = useTransition();
  const length = callLength(calUrl);
  const { t } = useI18n();

  const handleOpenChange = useCallback((nextOpen: boolean) => {
    // Defer the heavy mount so the button's pressed state paints first
    if (nextOpen) startTransition(() => setOpen(true));
    else setOpen(false);
  }, []);

  // Not a Cal.com link (e.g. Calendly): open it in a new tab instead of embedding
  if (!toEmbedUrl(calUrl, "light")) {
    return (
      <Slot
        onClick={() => window.open(calUrl, "_blank", "noopener,noreferrer")}
      >
        {trigger}
      </Slot>
    );
  }

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[150] bg-foreground/40 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-1/2 left-1/2 z-[160] flex h-[88dvh] w-[min(96vw,820px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[1.75rem] border border-border bg-background shadow-2xl duration-200 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
        >
          <div className="flex shrink-0 items-center justify-between gap-4 border-b border-border px-6 py-4">
            <div>
              <Dialog.Title className="font-display text-xl font-light tracking-tight text-foreground">
                {fill(t.contact.calendar.title, { name })}
              </Dialog.Title>
              <p className="text-sm text-muted-foreground">
                {length ? `${length} · ` : ""}
                {t.contact.calendar.subtitle}
              </p>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label={t.contact.calendar.close}
                className="flex size-10 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <HugeiconsIcon
                  icon={Cancel01Icon}
                  size={16}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </button>
            </Dialog.Close>
          </div>
          <CalEmbed
            calUrl={calUrl}
            name={name}
            className="min-h-0 flex-1 rounded-none"
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
