"use client";

import type React from "react";
import { useI18n } from "@/components/i18n/provider";
import { Button } from "@/components/ui/button";

/** Shown when a page fails to render. The error itself is reported by Next.js, not shown to visitors. */
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}): React.JSX.Element {
  const { t } = useI18n();
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-start justify-center gap-5 px-5 py-20 sm:px-8">
      <h1 className="font-display text-h2 text-foreground">{t.error.title}</h1>
      <p className="text-lead text-muted-foreground">{t.error.text}</p>
      <Button type="button" size="lg" onClick={() => reset()}>
        {t.error.retry}
      </Button>
    </div>
  );
}
