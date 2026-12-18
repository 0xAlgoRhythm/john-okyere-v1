import "./globals.css";
import type { Metadata } from "next";
import type React from "react";
import { bodyClassName } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

/** 404 for addresses that match no route at all (e.g. /fr/anything). */
export default function GlobalNotFound(): React.JSX.Element {
  return (
    <html lang="en">
      <body className={bodyClassName}>
        <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center text-foreground">
          <h1 className="font-display text-h2">Page not found</h1>
          <p className="text-muted-foreground">
            This page doesn&rsquo;t exist or has moved.
          </p>
          <p className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
            <a href="/" className="underline underline-offset-4">
              Home
            </a>
            <a href="/pt" lang="pt-BR" className="underline underline-offset-4">
              Início
            </a>
            <a href="/es" lang="es" className="underline underline-offset-4">
              Inicio
            </a>
          </p>
        </main>
      </body>
    </html>
  );
}
