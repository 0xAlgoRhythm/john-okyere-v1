"use client";

import { saveContactProvider } from "@/app/admin/actions";
import { FormMessage } from "@/components/admin/form-message";
import { helpClass } from "@/components/admin/styles";
import { SubmitButton } from "@/components/admin/submit-button";
import { useFormAction } from "@/components/admin/use-form-action";

interface ContactSettingsFormProps {
  provider: "resend" | "web3forms";
  resendReady: boolean;
  web3formsReady: boolean;
}

/** Settings → Contact messages: which email sender goes first. The other one is the backup. */
export function ContactSettingsForm({
  provider,
  resendReady,
  web3formsReady,
}: ContactSettingsFormProps) {
  const { state, pending, onSubmit } = useFormAction(saveContactProvider);
  const options = [
    {
      value: "resend",
      label: "Resend (custom email template)",
      ready: resendReady,
      hint: resendReady
        ? "Key set in Vercel (RESEND_API_KEY)."
        : "Needs RESEND_API_KEY in Vercel and your domain verified at resend.com.",
    },
    {
      value: "web3forms",
      label: "Web3Forms (previous service, backup)",
      ready: web3formsReady,
      hint: web3formsReady
        ? "Access key set."
        : "Needs NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY in Vercel.",
    },
  ] as const;
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <FormMessage state={state} />
      <fieldset className="space-y-3">
        <legend className="sr-only">Email sender</legend>
        {options.map((o) => (
          <label
            key={o.value}
            className="flex items-start gap-3 text-sm text-foreground"
          >
            <input
              type="radio"
              name="provider"
              value={o.value}
              defaultChecked={provider === o.value}
              className="mt-1 accent-current"
            />
            <span>
              {o.label}
              <span className={`block ${helpClass}`}>{o.hint}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <SubmitButton pending={pending}>Save contact sender</SubmitButton>
    </form>
  );
}
