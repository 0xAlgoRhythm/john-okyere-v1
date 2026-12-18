"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Keeps the dashboard on screen when an action or page fails unexpectedly. */
export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="max-w-xl space-y-4">
      <h1 className="font-display text-3xl font-light tracking-tight">
        That did not work
      </h1>
      <p className="text-sm text-muted-foreground">
        Something went wrong while loading or saving. Nothing else was changed.
        Try again; if it keeps happening, reload the page or sign in again.
      </p>
      <div className="flex gap-2">
        <Button type="button" onClick={reset}>
          Try again
        </Button>
        <Button asChild variant="outline">
          <Link href="/admin">Back to the overview</Link>
        </Button>
      </div>
    </div>
  );
}
