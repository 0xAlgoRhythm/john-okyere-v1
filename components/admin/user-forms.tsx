"use client";

import {
  changeUserRole,
  createUser,
  removeUser,
  resetUserPassword,
} from "@/app/admin/actions";
import { FormMessage } from "@/components/admin/form-message";
import {
  errorClass,
  helpClass,
  inputClass,
  labelClass,
} from "@/components/admin/styles";
import { SubmitButton } from "@/components/admin/submit-button";
import { useFormAction } from "@/components/admin/use-form-action";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/password-policy";

/** Users → Add someone: email, name, role and a temporary password. */
export function CreateUserForm() {
  const { state, pending, onSubmit } = useFormAction(createUser);
  const errors = state.fieldErrors ?? {};
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <FormMessage state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="user-email" className={labelClass}>
            Email
          </label>
          <input
            id="user-email"
            name="email"
            type="email"
            required
            autoComplete="off"
            className={inputClass}
            aria-invalid={errors.email ? true : undefined}
          />
          {errors.email && <p className={errorClass}>{errors.email}</p>}
        </div>
        <div className="space-y-1.5">
          <label htmlFor="user-name" className={labelClass}>
            Name (optional)
          </label>
          <input
            id="user-name"
            name="name"
            maxLength={100}
            autoComplete="off"
            className={inputClass}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="user-role" className={labelClass}>
            Role
          </label>
          <select
            id="user-role"
            name="role"
            defaultValue="manager"
            className={inputClass}
          >
            <option value="manager">
              Manager: content, messages and bookings
            </option>
            <option value="owner">
              Owner: everything, including settings and users
            </option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="user-password" className={labelClass}>
            Temporary password
          </label>
          <input
            id="user-password"
            name="password"
            type="password"
            required
            minLength={MIN_PASSWORD_LENGTH}
            autoComplete="new-password"
            className={inputClass}
            aria-invalid={errors.password ? true : undefined}
          />
          {errors.password ? (
            <p className={errorClass}>{errors.password}</p>
          ) : (
            <p className={helpClass}>
              At least {MIN_PASSWORD_LENGTH} characters. Share it privately;
              they can change it under Settings.
            </p>
          )}
        </div>
      </div>
      <SubmitButton pending={pending} pendingLabel="Adding…">
        Add user
      </SubmitButton>
    </form>
  );
}

/** Users → one row: set a new temporary password (signs the person out). */
export function ResetPasswordForm({ id }: { id: string }) {
  const { state, pending, onSubmit } = useFormAction(resetUserPassword);
  const error = state.fieldErrors?.password;
  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-start gap-2">
      <input type="hidden" name="id" value={id} />
      <div className="min-w-48 flex-1 space-y-1">
        <label htmlFor={`reset-${id}`} className="sr-only">
          New temporary password
        </label>
        <input
          id={`reset-${id}`}
          name="password"
          type="password"
          placeholder="New temporary password"
          minLength={MIN_PASSWORD_LENGTH}
          autoComplete="new-password"
          className={inputClass}
        />
        {error && <p className={errorClass}>{error}</p>}
        {state.success && <p className={helpClass}>{state.success}</p>}
        {state.error && <p className={errorClass}>{state.error}</p>}
      </div>
      <SubmitButton pending={pending} pendingLabel="Saving…" variant="outline">
        Reset password
      </SubmitButton>
    </form>
  );
}

function RowMessage({
  state,
}: {
  state: { error?: string; success?: string };
}) {
  if (!state.error && !state.success) return null;
  return (
    <p
      role={state.error ? "alert" : "status"}
      className={state.error ? errorClass : helpClass}
    >
      {state.error ?? state.success}
    </p>
  );
}

/** Users → one row: change the role, with the result shown beside the button. */
export function ChangeRoleForm({
  id,
  email,
  role,
}: {
  id: string;
  email: string;
  role: string;
}) {
  const { state, pending, onSubmit } = useFormAction(changeUserRole);
  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <label htmlFor={`role-${id}`} className="sr-only">
        Role for {email}
      </label>
      <select
        id={`role-${id}`}
        name="role"
        defaultValue={role}
        className={`${inputClass} w-auto py-2`}
      >
        <option value="manager">Manager</option>
        <option value="owner">Owner</option>
      </select>
      <SubmitButton pending={pending} pendingLabel="Saving…" variant="outline">
        Change role
      </SubmitButton>
      <RowMessage state={state} />
    </form>
  );
}

/** Users → one row: remove the account, after a confirmation. */
export function RemoveUserButton({ id, email }: { id: string; email: string }) {
  const { state, pending, onSubmit } = useFormAction(removeUser);
  return (
    <form
      onSubmit={(e) => {
        if (
          !window.confirm(
            `Remove ${email}? They will be signed out and lose access.`,
          )
        ) {
          e.preventDefault();
          return;
        }
        onSubmit(e);
      }}
      className="flex flex-wrap items-center gap-2"
    >
      <input type="hidden" name="id" value={id} />
      <SubmitButton
        pending={pending}
        variant="destructive"
        pendingLabel="Removing…"
      >
        Remove
      </SubmitButton>
      <RowMessage state={state} />
    </form>
  );
}
