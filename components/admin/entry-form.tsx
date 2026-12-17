"use client";

import { useState } from "react";
import { FormMessage } from "@/components/admin/form-message";
import { MediaInput } from "@/components/admin/media-input";
import {
  errorClass,
  helpClass,
  inputClass,
  labelClass,
} from "@/components/admin/styles";
import { SubmitButton } from "@/components/admin/submit-button";
import { useFormAction } from "@/components/admin/use-form-action";
import type { FormState } from "@/lib/admin/form-state";
import type { FieldDef } from "@/lib/content/collections";

export type EntryValues = Record<string, string | boolean>;

interface EntryFormProps {
  fields: FieldDef[];
  titleField: string;
  values: EntryValues;
  isNew: boolean;
  blobEnabled: boolean;
  action: (state: FormState, form: FormData) => Promise<FormState>;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function EntryForm({
  fields,
  titleField,
  values,
  isNew,
  blobEnabled,
  action,
}: EntryFormProps) {
  const { state, pending, onSubmit } = useFormAction(action);
  // On new entries the slug follows the title until it is edited by hand
  const [slug, setSlug] = useState(String(values.slug ?? ""));
  const [slugTouched, setSlugTouched] = useState(!isNew);

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <FormMessage state={state} />
      {fields.map((field) => {
        const id = `field-${field.name}`;
        const error = state.fieldErrors?.[field.name];
        const describedBy =
          [field.help && `${id}-help`, error && `${id}-error`]
            .filter(Boolean)
            .join(" ") || undefined;
        const common = {
          id,
          name: field.name,
          "aria-invalid": error ? true : undefined,
          "aria-describedby": describedBy,
        };
        const value = values[field.name];
        const str = typeof value === "string" ? value : "";

        let control: React.ReactNode;
        switch (field.type) {
          case "boolean":
            control = (
              <label
                htmlFor={id}
                className="flex items-center gap-3 text-sm text-foreground"
              >
                <input
                  type="checkbox"
                  {...common}
                  defaultChecked={value === true}
                  className="size-4 accent-current"
                />
                {field.label}
              </label>
            );
            break;
          case "slug":
            control = (
              <input
                {...common}
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                className={`${inputClass} font-mono`}
                required
              />
            );
            break;
          case "textarea":
          case "list":
            control = (
              <textarea
                {...common}
                defaultValue={str}
                rows={field.type === "list" ? 5 : 4}
                className={inputClass}
              />
            );
            break;
          case "markdown":
            control = (
              <textarea
                {...common}
                defaultValue={str}
                rows={22}
                spellCheck
                className={`${inputClass} font-mono text-[13px] leading-6`}
              />
            );
            break;
          case "number":
            control = (
              <input
                {...common}
                type="number"
                step={1}
                defaultValue={str}
                className={`${inputClass} max-w-40`}
              />
            );
            break;
          case "media":
            control = (
              <MediaInput
                id={id}
                name={field.name}
                defaultValue={str}
                blobEnabled={blobEnabled}
                invalid={Boolean(error)}
                describedBy={describedBy}
              />
            );
            break;
          default:
            control = (
              <input
                {...common}
                type={field.type === "url" ? "url" : "text"}
                defaultValue={str}
                required={field.required}
                className={inputClass}
                onChange={
                  field.name === titleField && !slugTouched
                    ? (e) => setSlug(slugify(e.target.value))
                    : undefined
                }
              />
            );
        }

        return (
          <div key={field.name} className="space-y-2">
            {field.type !== "boolean" && (
              <label htmlFor={id} className={labelClass}>
                {field.label}
                {field.required && <span className="text-destructive"> *</span>}
              </label>
            )}
            {control}
            {field.help && (
              <p id={`${id}-help`} className={helpClass}>
                {field.help}
              </p>
            )}
            {error && (
              <p id={`${id}-error`} className={errorClass}>
                {error}
              </p>
            )}
          </div>
        );
      })}
      <div className="sticky bottom-0 -mx-4 sm:-mx-6 border-t border-border/40 bg-background/90 backdrop-blur px-4 sm:px-6 py-3 flex items-center gap-3">
        <SubmitButton pending={pending}>
          {isNew ? "Create" : "Save changes"}
        </SubmitButton>
        {state.error && (
          // Visual reminder next to the button; the announced alert is at the top
          <span aria-hidden="true" className="text-sm text-red-500">
            {state.error}
          </span>
        )}
      </div>
    </form>
  );
}
