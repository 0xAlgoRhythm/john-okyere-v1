"use client";

import {
  type FormEvent,
  useActionState,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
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
  const formRef = useRef<HTMLFormElement | null>(null);
  // Set when the form is not sent at all (an upload is still running)
  const [blocked, setBlocked] = useState<FormState | null>(null);

  // After a rejected save, bring the first problem field into view and focus it
  useEffect(() => {
    if (!state.fieldErrors || Object.keys(state.fieldErrors).length === 0)
      return;
    const id = requestAnimationFrame(() => {
      const invalid = formRef.current?.querySelector<HTMLElement>(
        '[aria-invalid="true"]',
      );
      if (!invalid) return;
      invalid.scrollIntoView({ block: "center", behavior: "smooth" });
      invalid.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(id);
  }, [state]);

  return {
    state: blocked ?? state,
    pending: actionPending || transitionPending,
    onSubmit(event) {
      event.preventDefault();
      formRef.current = event.currentTarget;
      if (event.currentTarget.querySelector('[data-uploading="true"]')) {
        setBlocked({
          error: "A file is still uploading. Wait for it to finish, then save.",
        });
        return;
      }
      setBlocked(null);
      const data = new FormData(event.currentTarget);
      startTransition(() => dispatch(data));
    },
  };
}
