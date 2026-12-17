"use client";

import { type FormEvent, useActionState, useTransition } from "react";
import { type FormState, initialFormState } from "@/lib/admin/form-state";

type Action = (state: FormState, form: FormData) => Promise<FormState>;

/**
 * Like useActionState, but submits via onSubmit instead of the form `action`
 * prop. React resets uncontrolled fields after an `action` submit, which
 * would wipe unsaved edits whenever validation fails.
 */
export function useFormAction(action: Action): {
  state: FormState;
  pending: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
} {
  const [state, dispatch, actionPending] = useActionState(
    action,
    initialFormState,
  );
  const [transitionPending, startTransition] = useTransition();
  return {
    state,
    pending: actionPending || transitionPending,
    onSubmit(event) {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      startTransition(() => dispatch(data));
    },
  };
}
