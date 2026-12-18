import type React from "react";
import type { FormState } from "@/lib/admin/form-state";
import { cn } from "@/lib/utils";

interface FormFooterProps {
  state: FormState;
  children: React.ReactNode;
  className?: string;
}

/**
 * Save bar for long admin forms: sticks to the bottom of the screen, so the
 * button and the result of the last save are always in view. The message is
 * announced here (top-of-form messages are off screen on long forms).
 */
export function FormFooter({ state, children, className }: FormFooterProps) {
  const errors = Object.keys(state.fieldErrors ?? {}).length;
  const message = state.error
    ? errors > 0
      ? `${state.error} ${errors === 1 ? "1 field needs" : `${errors} fields need`} attention.`
      : state.error
    : state.success;
  return (
    <div
      className={cn(
        "sticky bottom-0 z-20 -mx-4 sm:-mx-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border bg-background/95 px-4 py-3 backdrop-blur sm:px-8",
        className,
      )}
    >
      {children}
      {message && (
        <p
          role={state.error ? "alert" : "status"}
          className={cn(
            "text-sm",
            state.error ? "text-destructive" : "text-foreground",
          )}
        >
          {message}
        </p>
      )}
    </div>
  );
}
