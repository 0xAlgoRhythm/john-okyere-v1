import type { Metadata } from "next";
import type React from "react";
import { Link } from "@/components/i18n/link";
import { Button } from "@/components/ui/button";
import { getI18n } from "@/lib/i18n/server";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

/** Shown when a page asks for something that doesn't exist, e.g. an unknown project slug. */
export default async function NotFound(): Promise<React.JSX.Element> {
  const { t } = await getI18n();
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-start justify-center gap-5 px-5 py-20 sm:px-8">
      <h1 className="font-display text-h2 text-foreground">
        {t.notFound.title}
      </h1>
      <p className="text-lead text-muted-foreground">{t.notFound.text}</p>
      <Button asChild size="lg">
        <Link href="/">{t.notFound.back}</Link>
      </Button>
    </div>
  );
}
