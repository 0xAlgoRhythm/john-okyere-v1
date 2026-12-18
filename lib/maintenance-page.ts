import { LOCALE_INFO, type Locale } from "@/lib/i18n/config";
import { en } from "@/lib/i18n/dictionaries/en";
import { es } from "@/lib/i18n/dictionaries/es";
import { pt } from "@/lib/i18n/dictionaries/pt";
import type { MaintenanceState } from "@/lib/maintenance";

const WORDS: Record<Locale, (typeof en)["maintenance"]> = {
  en: en.maintenance,
  pt: pt.maintenance,
  es: es.maintenance,
};

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/**
 * The page every public URL returns while maintenance mode is on (with HTTP 503,
 * so search engines keep the indexed pages and come back later).
 * Self-contained: no scripts, no fonts to load, colours from the site palette.
 */
export function maintenanceHtml(
  locale: Locale,
  state: MaintenanceState,
): string {
  const t = WORDS[locale];
  const name = escapeHtml(state.name);
  const note = state.message
    ? `<p class="note">${escapeHtml(state.message)}</p>`
    : "";
  const email = state.email
    ? `<p class="contact">${escapeHtml(t.contact)} <a href="mailto:${escapeHtml(state.email)}">${escapeHtml(state.email)}</a></p>`
    : "";
  return `<!DOCTYPE html>
<html lang="${LOCALE_INFO[locale].htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${escapeHtml(t.title)} - ${name}</title>
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<style>
:root{color-scheme:light dark;--bg:oklch(0.985 0.004 85);--fg:oklch(0.21 0.01 60);--muted:oklch(0.5 0.01 60);--line:oklch(0.88 0.008 80)}
@media (prefers-color-scheme:dark){:root{--bg:oklch(0.17 0.006 60);--fg:oklch(0.95 0.006 85);--muted:oklch(0.7 0.01 70);--line:oklch(0.3 0.008 60)}}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:2rem;background:var(--bg);color:var(--fg);font:400 1rem/1.65 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:34rem}
.name{margin:0 0 3rem;font-size:.875rem;color:var(--muted)}
h1{margin:0 0 1rem;font:300 clamp(2.75rem,9vw,4.5rem)/1.02 ui-serif,Georgia,"Times New Roman",serif;letter-spacing:-.02em}
p{margin:0 0 1rem}
.note{padding-left:1rem;border-left:2px solid var(--line)}
.contact{margin-top:2.5rem;font-size:.875rem;color:var(--muted)}
a{color:var(--fg);text-decoration:none;border-bottom:1px dashed currentColor}
a:hover,a:focus-visible{border-bottom-style:solid}
</style>
</head>
<body>
<main>
<p class="name">${name}</p>
<h1>${escapeHtml(t.title)}</h1>
<p>${escapeHtml(t.text)}</p>
${note}
${email}
</main>
</body>
</html>`;
}
