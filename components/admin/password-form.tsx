"use client";

import { useActionState } from "react";
import { changePassword } from "@/app/admin/actions";
import { FormMessage } from "@/components/admin/form-message";
import { errorClass, inputClass, labelClass } from "@/components/admin/styles";
import { SubmitButton } from "@/components/admin/submit-button";
import { initialFormState } from "@/lib/admin/form-state";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/password-policy";

const FIELDS = [
  {
    name: "currentPassword",
    label: "Current password",
    autoComplete: "current-password",
  },
  {
    name: "newPassword",
    label: `New password (min ${MIN_PASSWORD_LENGTH} characters)`,
    autoComplete: "new-password",
  },
  {
    name: "confirmPassword",
    label: "Repeat new password",
    autoComplete: "new-password",
  },
] as const;

export function PasswordForm() {
  const [state, action] = useActionState(changePassword, initialFormState);
  return (
    <form action={action} className="space-y-5">
      <FormMessage state={state} />
      {FIELDS.map((f) => (
        <div key={f.name} className="space-y-2">
          <label htmlFor={f.name} className={labelClass}>
            {f.label}
          </label>
          <input
            id={f.name}
            name={f.name}
            type="password"
            autoComplete={f.autoComplete}
            required
            className={inputClass}
          />
          {state.fieldErrors?.[f.name] && (
            <p className={errorClass}>{state.fieldErrors[f.name]}</p>
          )}
        </div>
      ))}
      <SubmitButton>Change password</SubmitButton>
    </form>
  );
}
