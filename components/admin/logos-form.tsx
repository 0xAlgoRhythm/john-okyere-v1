"use client";

import { saveLogos } from "@/app/admin/actions";
import { FormMessage } from "@/components/admin/form-message";
import { MediaInput } from "@/components/admin/media-input";
import { errorClass, helpClass, labelClass } from "@/components/admin/styles";
import { SubmitButton } from "@/components/admin/submit-button";
import { useFormAction } from "@/components/admin/use-form-action";

export interface LogoSlot {
  name: string;
  /** Where the name appears, for example "Experience" */
  where: string;
  /** The logo set in the admin, or "" */
  logo: string;
  dark: boolean;
  /** The built-in logo file shown on the site when nothing is set, or "" */
  builtIn: string;
}

interface LogosFormProps {
  slots: LogoSlot[];
  blobEnabled: boolean;
}

/** One slot per company, school and brand. Leave a slot empty to use the built-in logo (or a letter tile). */
export function LogosForm({ slots, blobEnabled }: LogosFormProps) {
  const { state, pending, onSubmit } = useFormAction(saveLogos);
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <FormMessage state={state} />
      <input type="hidden" name="count" value={slots.length} />
      <ul className="space-y-4">
        {slots.map((slot, i) => {
          const error = state.fieldErrors?.[`logo-${i}`];
          const inputId = `logo-${i}`;
          return (
            <li
              key={slot.name}
              className="space-y-2 rounded-xl border border-border p-4"
            >
              <input type="hidden" name={`name-${i}`} value={slot.name} />
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <label htmlFor={inputId} className={labelClass}>
                  {slot.name}
                </label>
                <span className={helpClass}>{slot.where}</span>
              </div>
              <MediaInput
                id={inputId}
                name={`logo-${i}`}
                defaultValue={slot.logo}
                blobEnabled={blobEnabled}
                invalid={Boolean(error)}
                describedBy={error ? `${inputId}-error` : undefined}
              />
              {error && (
                <p id={`${inputId}-error`} className={errorClass}>
                  {error}
                </p>
              )}
              <label className="flex items-center gap-2 text-sm text-foreground">
                <input
                  type="checkbox"
                  name={`dark-${i}`}
                  defaultChecked={slot.dark}
                  className="accent-current"
                />
                White logo (show it on a dark tile)
              </label>
              <p className={helpClass}>
                {slot.builtIn
                  ? `Empty uses the built-in logo (${slot.builtIn}).`
                  : "Empty shows a coloured letter tile."}
              </p>
            </li>
          );
        })}
      </ul>
      <SubmitButton pending={pending}>Save logos</SubmitButton>
    </form>
  );
}
