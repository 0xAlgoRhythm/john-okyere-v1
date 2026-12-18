"use client";

import { ArrowUpRight03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type React from "react";
import { useId, useRef, useState } from "react";
import { sendContactMessage } from "@/app/actions/contact";
import { useI18n } from "@/components/i18n/provider";
import {
  CalEmbed,
  callLength,
  toEmbedUrl,
} from "@/components/sections/cal-booking-modal";
import { buttonVariants } from "@/components/ui/button";
import type { SiteSettings } from "@/lib/content/site-settings";
import { cn } from "@/lib/utils";

interface ContactSectionProps {
  name: string;
  links: SiteSettings["links"];
  /** h1 on /contact, h2 when the section sits on the home page */
  headingLevel?: "h1" | "h2";
  className?: string;
}

type Tab = "book" | "message";
type SendState =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "error"; message: string };

const fieldClass =
  "w-full rounded-xl border border-input bg-background px-3.5 py-3 text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-foreground/40 focus:ring-2 focus:ring-ring/30";
const labelClass = "text-sm font-medium text-foreground";

interface Row {
  label: string;
  meta: string;
  href?: string;
  onClick?: () => void;
}

function MessageForm(): React.JSX.Element {
  const [state, setState] = useState<SendState>({ kind: "idle" });
  const formRef = useRef<HTMLFormElement>(null);
  const id = useId();
  const { t, locale } = useI18n();

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    e.preventDefault();
    setState({ kind: "sending" });
    const formData = new FormData(e.currentTarget);
    formData.append("lang", locale);
    try {
      const result = await sendContactMessage({ ok: false }, formData);
      if (result.ok) {
        setState({ kind: "sent" });
        formRef.current?.reset();
      } else {
        setState({
          kind: "error",
          message:
            result.error === "invalid"
              ? t.contact.form.invalid
              : t.contact.form.failed,
        });
      }
    } catch {
      setState({ kind: "error", message: t.contact.form.offline });
    }
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor={`${id}-name`} className={labelClass}>
            {t.contact.form.name}
          </label>
          <input
            id={`${id}-name`}
            name="name"
            maxLength={100}
            required
            autoComplete="name"
            placeholder={t.contact.form.namePlaceholder}
            className={fieldClass}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor={`${id}-email`} className={labelClass}>
            {t.contact.form.email}
          </label>
          <input
            id={`${id}-email`}
            name="email"
            maxLength={200}
            type="email"
            required
            autoComplete="email"
            placeholder={t.contact.form.emailPlaceholder}
            className={fieldClass}
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <label htmlFor={`${id}-company`} className={labelClass}>
          {t.contact.form.company}{" "}
          <span className="font-normal text-muted-foreground">
            {t.contact.form.optional}
          </span>
        </label>
        <input
          id={`${id}-company`}
          name="company"
          maxLength={200}
          autoComplete="organization"
          className={fieldClass}
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor={`${id}-message`} className={labelClass}>
          {t.contact.form.message}
        </label>
        <textarea
          id={`${id}-message`}
          name="message"
          minLength={10}
          maxLength={5000}
          required
          rows={6}
          placeholder={t.contact.form.messagePlaceholder}
          className={cn(fieldClass, "resize-y")}
        />
      </div>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p
          role="status"
          aria-live="polite"
          className={cn(
            "text-sm",
            state.kind === "sent" && "text-sea",
            state.kind === "error" && "text-destructive",
          )}
        >
          {state.kind === "sent" && t.contact.form.sent}
          {state.kind === "error" && state.message}
        </p>
        <button
          type="submit"
          disabled={state.kind === "sending"}
          className={buttonVariants({ size: "lg", className: "sm:min-w-40" })}
        >
          {state.kind === "sending"
            ? t.contact.form.sending
            : t.contact.form.send}
        </button>
      </div>
    </form>
  );
}

export function ContactSection({
  name,
  links,
  headingLevel = "h2",
  className,
}: ContactSectionProps): React.JSX.Element {
  const canEmbed = Boolean(links.cal && toEmbedUrl(links.cal, "light"));
  const [tab, setTab] = useState<Tab>(canEmbed ? "book" : "message");
  const tabRefs = useRef<Record<Tab, HTMLButtonElement | null>>({
    book: null,
    message: null,
  });
  const cardRef = useRef<HTMLDivElement>(null);
  const { t } = useI18n();

  /** Opens a tab and, when the card is off screen (phones), scrolls to it. */
  function openTab(next: Tab): void {
    setTab(next);
    const card = cardRef.current;
    if (card && card.getBoundingClientRect().top > window.innerHeight * 0.6) {
      card.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
  const baseId = useId();
  const Heading = headingLevel;
  const length = links.cal ? callLength(links.cal) : null;
  const email = links.email.replace(/^mailto:/, "");

  const tabs: { key: Tab; label: string }[] = canEmbed
    ? [
        { key: "book", label: t.contact.bookTab },
        { key: "message", label: t.contact.messageTab },
      ]
    : [{ key: "message", label: t.contact.messageTab }];

  const rows: Row[] = [
    ...(canEmbed
      ? [
          {
            label: t.contact.introCall,
            meta: `${t.contact.free}${length ? ` · ${length}` : ""}`,
            onClick: () => openTab("book"),
          },
        ]
      : links.cal
        ? [
            {
              label: t.contact.introCall,
              meta: t.contact.bookOnline,
              href: links.cal,
            },
          ]
        : []),
    ...(email
      ? [{ label: email, meta: t.contact.email, href: links.email }]
      : []),
    { label: t.contact.ghana, meta: t.contact.onSiteAndRemote },
    { label: t.contact.brazil, meta: t.contact.onSiteAndRemote },
    { label: t.contact.worldwide, meta: t.contact.remote },
    ...(links.linkedin
      ? [{ label: "LinkedIn", meta: t.contact.profile, href: links.linkedin }]
      : []),
    ...(links.resume
      ? [{ label: t.contact.resume, meta: t.contact.pdf, href: links.resume }]
      : []),
  ];

  function onTabKey(e: React.KeyboardEvent<HTMLButtonElement>): void {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const i = tabs.findIndex((item) => item.key === tab);
    const next =
      tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length]
        .key;
    setTab(next);
    tabRefs.current[next]?.focus();
  }

  const rowClass =
    "flex items-baseline justify-between gap-4 border-b border-border py-4";

  return (
    <section
      id="contact"
      aria-labelledby={`${baseId}-title`}
      className={cn("scroll-mt-20", className)}
    >
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <Heading
            id={`${baseId}-title`}
            className="font-display text-h2 text-foreground text-balance"
          >
            {t.contact.heading}
          </Heading>
          <p className="mt-5 max-w-md text-lead text-muted-foreground text-pretty">
            {t.contact.intro}
          </p>
          <ul className="mt-10 border-t border-border">
            {rows.map((row) => {
              const content = (
                <>
                  <span className="text-foreground">{row.label}</span>
                  <span className="flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground">
                    {row.meta}
                    {row.href && !row.href.startsWith("mailto:") && (
                      <HugeiconsIcon
                        icon={ArrowUpRight03Icon}
                        size={14}
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                    )}
                  </span>
                </>
              );
              const interactive =
                "group w-full text-left transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&>span:first-child]:transition-transform hover:[&>span:first-child]:translate-x-1";
              return (
                <li key={row.label}>
                  {row.href ? (
                    <a
                      href={row.href}
                      {...(row.href.startsWith("mailto:")
                        ? {}
                        : { target: "_blank", rel: "noopener noreferrer" })}
                      className={cn(rowClass, interactive)}
                    >
                      {content}
                    </a>
                  ) : row.onClick ? (
                    <button
                      type="button"
                      onClick={row.onClick}
                      className={cn(rowClass, interactive)}
                    >
                      {content}
                    </button>
                  ) : (
                    <div className={rowClass}>{content}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <div ref={cardRef} className="scroll-mt-24 lg:col-span-8">
          <div
            role="tablist"
            aria-label={t.contact.ways}
            className="inline-flex rounded-full bg-raised p-1"
          >
            {tabs.map((item) => (
              <button
                key={item.key}
                ref={(el) => {
                  tabRefs.current[item.key] = el;
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${item.key}`}
                aria-selected={tab === item.key}
                aria-controls={`${baseId}-panel-${item.key}`}
                tabIndex={tab === item.key ? 0 : -1}
                onClick={() => setTab(item.key)}
                onKeyDown={onTabKey}
                className={cn(
                  "rounded-full px-5 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  tab === item.key
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          {canEmbed && (
            <div
              role="tabpanel"
              id={`${baseId}-panel-book`}
              aria-labelledby={`${baseId}-tab-book`}
              hidden={tab !== "book"}
              className="mt-6"
            >
              <CalEmbed
                calUrl={links.cal}
                name={name}
                hideDetails
                className="h-[640px] border border-border sm:h-[600px]"
              />
              <p className="mt-3 text-sm text-muted-foreground">
                {t.contact.timezoneNote}
              </p>
            </div>
          )}
          <div
            role="tabpanel"
            id={`${baseId}-panel-message`}
            aria-labelledby={`${baseId}-tab-message`}
            hidden={tab !== "message"}
            className="mt-6 rounded-2xl border border-border bg-card p-5 sm:p-7"
          >
            <MessageForm />
          </div>
        </div>
      </div>
    </section>
  );
}
