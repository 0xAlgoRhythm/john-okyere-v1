"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";

interface SubmitButtonProps {
  children: React.ReactNode;
  pendingLabel?: string;
  variant?: "default" | "destructive" | "outline";
  /** Pass when the form submits via onSubmit (useFormStatus only tracks `action`). */
  pending?: boolean;
}

export function SubmitButton({
  children,
  pendingLabel = "Saving…",
  variant = "default",
  pending: pendingProp,
}: SubmitButtonProps) {
  const status = useFormStatus();
  const pending = pendingProp ?? status.pending;
  return (
    <Button
      type="submit"
      variant={variant}
      disabled={pending}
      aria-busy={pending}
    >
      {pending ? pendingLabel : children}
    </Button>
  );
}
