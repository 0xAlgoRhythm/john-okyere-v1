"use client";

import { saveMaintenance } from "@/app/admin/actions";
import { FormMessage } from "@/components/admin/form-message";
import {
  errorClass,
  helpClass,
  inputClass,
  labelClass,
} from "@/components/admin/styles";
import { SubmitButton } from "@/components/admin/submit-button";
import { useFormAction } from "@/components/admin/use-form-action";

interface MaintenanceFormProps {
  enabled: boolean;
  message: string;
}

/** Settings → Maintenance mode: one switch plus an optional note for visitors. */
export function MaintenanceForm({ enabled, message }: MaintenanceFormProps) {
  const { state, pending, onSubmit } = useFormAction(saveMaintenance);
  const messageError = state.fieldErrors?.message;
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <FormMessage state={state} />
      <label className="flex items-start gap-3 text-sm text-foreground">
        <input
          type="checkbox"
          name="enabled"
          defaultChecked={enabled}
          className="mt-0.5 size-4 accent-current"
        />
        <span>
          Put the site in maintenance mode
          <span className={`block ${helpClass}`}>
            Every public page shows a short “back soon” page in the visitor’s
            language, with your email. Search engines are told it is temporary
            (HTTP 503), so your pages stay indexed. While you are signed in here
            you still see the normal site.
          </span>
        </span>
      </label>
      <div className="space-y-2">
        <label htmlFor="maintenance-message" className={labelClass}>
          Note for visitors (optional)
        </label>
        <textarea
          id="maintenance-message"
          name="message"
          rows={2}
          maxLength={300}
          defaultValue={message}
          placeholder="e.g. Back on Monday with a new projects section."
          aria-invalid={messageError ? true : undefined}
          className={inputClass}
        />
        {messageError && <p className={errorClass}>{messageError}</p>}
      </div>
      <SubmitButton pending={pending}>Save maintenance mode</SubmitButton>
    </form>
  );
}
