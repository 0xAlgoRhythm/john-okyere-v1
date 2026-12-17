import type { FormState } from "@/lib/admin/form-state";

interface FormMessageProps {
  state: FormState;
}

export function FormMessage({ state }: FormMessageProps) {
  if (state.error) {
    return (
      <p
        role="alert"
        className="bezel border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-500"
      >
        {state.error}
      </p>
    );
  }
  if (state.success) {
    return (
      <p
        role="status"
        className="bezel border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-500"
      >
        {state.success}
      </p>
    );
  }
  return null;
}
