"use client";

import { saveSettings } from "@/app/admin/actions";
import { FormFooter } from "@/components/admin/form-footer";
import { MediaInput } from "@/components/admin/media-input";
import {
  cardClass,
  errorClass,
  inputClass,
  labelClass,
} from "@/components/admin/styles";
import { SubmitButton } from "@/components/admin/submit-button";
import { useFormAction } from "@/components/admin/use-form-action";
import { LINK_KEYS, type SiteSettings } from "@/lib/content/site-settings";

interface SettingsFormProps {
  settings: SiteSettings;
  blobEnabled: boolean;
  /** When the stored settings last changed; a save from an older copy is refused */
  version: string;
}

const LINK_LABELS: Record<(typeof LINK_KEYS)[number], string> = {
  twitter: "X / Twitter",
  github: "GitHub",
  email: "Email (mailto:…)",
  linkedin: "LinkedIn",
  telegram: "Telegram",
  discord: "Discord",
  cal: "Cal.com booking",
  resume: "Résumé (URL or upload)",
  blog: "Blog",
  projects: "Projects",
};

export function SettingsForm({
  settings,
  blobEnabled,
  version,
}: SettingsFormProps) {
  const { state, pending, onSubmit } = useFormAction(saveSettings);
  const err = (k: string) => state.fieldErrors?.[k];

  function field(
    name: string,
    label: string,
    value: string,
    kind: "input" | "textarea" = "input",
  ) {
    const id = `s-${name}`;
    return (
      <div className="space-y-2">
        <label htmlFor={id} className={labelClass}>
          {label}
        </label>
        {kind === "textarea" ? (
          <textarea
            id={id}
            name={name}
            defaultValue={value}
            rows={4}
            className={inputClass}
            aria-invalid={err(name) ? true : undefined}
          />
        ) : (
          <input
            id={id}
            name={name}
            defaultValue={value}
            className={inputClass}
            aria-invalid={err(name) ? true : undefined}
          />
        )}
        {err(name) && <p className={errorClass}>{err(name)}</p>}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <input type="hidden" name="version" value={state.version ?? version} />
      <section className={`${cardClass} space-y-5`}>
        <h2 className="text-base font-medium text-foreground">
          Identity & SEO
        </h2>
        {field("name", "Name", settings.name)}
        {field("title", "Title / tagline", settings.title)}
        {field(
          "description",
          "Description (search engines and social cards)",
          settings.description,
          "textarea",
        )}
        {field("url", "Site URL", settings.url)}
        <div className="space-y-2">
          <span className={labelClass}>Social card image</span>
          <MediaInput
            name="ogImage"
            defaultValue={settings.ogImage}
            blobEnabled={blobEnabled}
            invalid={Boolean(err("ogImage"))}
          />
          {err("ogImage") && <p className={errorClass}>{err("ogImage")}</p>}
        </div>
        {field(
          "seo.googleVerification",
          'Google Search Console verification code (the content="…" value of the HTML tag method)',
          settings.seo.googleVerification,
        )}
        {field(
          "seo.bingVerification",
          "Bing Webmaster Tools verification code (msvalidate.01 content value)",
          settings.seo.bingVerification,
        )}
      </section>
      <section className={`${cardClass} space-y-5`}>
        <h2 className="text-base font-medium text-foreground">
          About section (home page)
        </h2>
        {field(
          "about.headline",
          "Headline (large text at the top of the home page)",
          settings.about.headline,
        )}
        <div className="space-y-2">
          <span className={labelClass}>
            Portrait (hero photo, portrait orientation works best)
          </span>
          <MediaInput
            name="about.portrait"
            defaultValue={settings.about.portrait}
            blobEnabled={blobEnabled}
            invalid={Boolean(err("about.portrait"))}
          />
          {err("about.portrait") && (
            <p className={errorClass}>{err("about.portrait")}</p>
          )}
        </div>
        {field(
          "about.portraitCaption",
          "Portrait caption",
          settings.about.portraitCaption,
        )}
        {field(
          "about.location",
          "Where you are based (shown under your name)",
          settings.about.location,
        )}
        {field(
          "about.availability",
          "Availability (next to the green dot; leave empty to hide)",
          settings.about.availability,
        )}
        {field("about.bio", "Bio", settings.about.bio, "textarea")}
        {field(
          "about.services",
          "What I do (one per line: Title | description)",
          settings.about.services,
          "textarea",
        )}
        <p className="-mt-3 text-xs text-zinc-500">
          Wrap words in **double asterisks** to highlight them.
        </p>
        {field(
          "about.highlightLabel",
          "Highlight card label (leave empty to hide the card)",
          settings.about.highlightLabel,
        )}
        {field(
          "about.highlightQuote",
          "Highlight card quote",
          settings.about.highlightQuote,
        )}
      </section>
      <section className={`${cardClass} space-y-5`}>
        <h2 className="text-base font-medium text-foreground">Links</h2>
        {LINK_KEYS.map((k) =>
          k === "resume" ? (
            <div key={k} className="space-y-2">
              <span className={labelClass}>{LINK_LABELS[k]}</span>
              <MediaInput
                name="links.resume"
                defaultValue={settings.links.resume}
                blobEnabled={blobEnabled}
                invalid={Boolean(err("links.resume"))}
              />
              {err("links.resume") && (
                <p className={errorClass}>{err("links.resume")}</p>
              )}
            </div>
          ) : (
            <div key={k}>
              {field(`links.${k}`, LINK_LABELS[k], settings.links[k])}
            </div>
          ),
        )}
      </section>
      <FormFooter state={state}>
        <SubmitButton pending={pending}>Save settings</SubmitButton>
      </FormFooter>
    </form>
  );
}
