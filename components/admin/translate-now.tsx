"use client";

import { runTranslations } from "@/app/admin/actions";
import { FormMessage } from "@/components/admin/form-message";
import { SubmitButton } from "@/components/admin/submit-button";
import { useFormAction } from "@/components/admin/use-form-action";

/** Button that runs the automatic translation of everything still waiting. */
export function TranslateNow({ disabled }: { disabled: boolean }) {
  const { state, pending, onSubmit } = useFormAction(runTranslations);
  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <FormMessage state={state} />
      <SubmitButton pending={pending} pendingLabel="Translating… (this can take a few minutes)">
        {disabled ? "Add a Gemini API key in Settings first" : "Translate now"}
      </SubmitButton>
    </form>
  );
}
