"use client";

import { SubmitButton } from "@/components/admin/submit-button";

interface ConfirmDeleteProps {
  action: () => Promise<void>;
  what: string;
  label?: string;
}

/** A form button that asks for confirmation before running a destructive server action. */
export function ConfirmDelete({
  action,
  what,
  label = "Delete",
}: ConfirmDeleteProps) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm(`Delete ${what}? This cannot be undone.`))
          e.preventDefault();
      }}
    >
      <SubmitButton variant="destructive" pendingLabel="Deleting…">
        {label}
      </SubmitButton>
    </form>
  );
}
