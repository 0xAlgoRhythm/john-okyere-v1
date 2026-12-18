"use client";

import { saveSiteText } from "@/app/admin/actions";
import { FormFooter } from "@/components/admin/form-footer";
import {
  cardClass,
  errorClass,
  inputClass,
  labelClass,
} from "@/components/admin/styles";
import { SubmitButton } from "@/components/admin/submit-button";
import { useFormAction } from "@/components/admin/use-form-action";
import type { SiteText } from "@/lib/content/site-text";

interface SiteTextFormProps {
  lang: string;
  text: SiteText;
  /** English values, shown under each field for reference. */
  english: SiteText;
  /** When the stored translation last changed; a save from an older copy is refused */
  version: string;
}

const FIELDS: { name: keyof SiteText; label: string; kind?: "textarea" }[] = [
  { name: "title", label: "Title / tagline" },
  {
    name: "description",
    label: "Description (search engines and social cards)",
    kind: "textarea",
  },
  { name: "location", label: "Where you are based" },
  { name: "headline", label: "Home page headline" },
  { name: "availability", label: "Availability (leave empty to hide)" },
  { name: "portraitCaption", label: "Portrait caption" },
  { name: "bio", label: "Bio", kind: "textarea" },
  {
    name: "services",
    label: "What I do (one per line: Title | description)",
    kind: "textarea",
  },
];

export function SiteTextForm({
  lang,
  text,
  english,
  version,
}: SiteTextFormProps) {
  const { state, pending, onSubmit } = useFormAction(saveSiteText);
  const err = (k: string) => state.fieldErrors?.[k];

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="version" value={state.version ?? version} />
      <section className={`${cardClass} space-y-5`}>
        {FIELDS.map((f) => {
          const id = `t-${f.name}`;
          return (
            <div key={f.name} className="space-y-2">
              <label htmlFor={id} className={labelClass}>
                {f.label}
              </label>
              {f.kind === "textarea" ? (
                <textarea
                  id={id}
                  name={f.name}
                  defaultValue={text[f.name]}
                  rows={f.name === "services" ? 6 : 4}
                  className={inputClass}
                  aria-invalid={err(f.name) ? true : undefined}
                />
              ) : (
                <input
                  id={id}
                  name={f.name}
                  defaultValue={text[f.name]}
                  className={inputClass}
                  aria-invalid={err(f.name) ? true : undefined}
                />
              )}
              {english[f.name] && (
                <p className="text-xs text-muted-foreground whitespace-pre-line line-clamp-3">
                  English: {english[f.name]}
                </p>
              )}
              {err(f.name) && <p className={errorClass}>{err(f.name)}</p>}
            </div>
          );
        })}
      </section>
      <FormFooter state={state}>
        <SubmitButton pending={pending}>Save translation</SubmitButton>
      </FormFooter>
    </form>
  );
}
