import type { FormState } from "@/lib/admin/form-state";

interface FormMessageProps {
  state: FormState;
}

export function FormMessage({ state }: FormMessageProps) {
  if (state.error) {
    return (
      <p
        role="alert"
        className="rounded-xl border border-border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
      >
        {state.error}
      </p>
    );
  }
  if (state.success) {
    return (
      <p
        role="status"
        className="rounded-xl border border-border border-sea/40 bg-sea/10 px-4 py-3 text-sm text-foreground"
      >
        {state.success}
      </p>
    );
  }
  return null;
}
