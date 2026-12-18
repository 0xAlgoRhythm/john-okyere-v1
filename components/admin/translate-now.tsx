"use client";

import Link from "next/link";
import { runTranslations } from "@/app/admin/actions";
import { FormMessage } from "@/components/admin/form-message";
import { SubmitButton } from "@/components/admin/submit-button";
import { useFormAction } from "@/components/admin/use-form-action";

/** Button that runs the automatic translation of everything still waiting. */
export function TranslateNow({ disabled }: { disabled: boolean }) {
  const { state, pending, onSubmit } = useFormAction(runTranslations);
  if (disabled) {
    return (
      <Link
        href="/admin/settings#translation"
        className="inline-flex h-9 items-center rounded-full border border-border px-4 text-sm text-foreground hover:border-foreground/40"
      >
        Add an AI key in Settings to translate
      </Link>
    );
  }
  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <FormMessage state={state} />
      <SubmitButton
        pending={pending}
        pendingLabel="Translating… (this can take a few minutes)"
      >
        Translate now
      </SubmitButton>
    </form>
  );
}
