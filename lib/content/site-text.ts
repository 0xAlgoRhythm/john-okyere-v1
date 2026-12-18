import { z } from "zod";
import type { SiteSettings } from "@/lib/content/site-settings";
import type { Locale } from "@/lib/i18n/config";

/**
 * The parts of the site settings written in words (title, headline, bio...).
 * English lives in the main settings row; Portuguese and Spanish versions are
 * stored as "site:pt" and "site:es" and edited at /admin/translations.
 * An empty field falls back to the built-in translation below.
 */

export type TranslatedLocale = Exclude<Locale, "en">;
export const TRANSLATED_LOCALES: readonly TranslatedLocale[] = ["pt", "es"];

export function isTranslatedLocale(value: unknown): value is TranslatedLocale {
  return value === "pt" || value === "es";
}

export function siteTextKey(locale: TranslatedLocale): string {
  return `site:${locale}`;
}

export const siteTextSchema = z.object({
  title: z.string().trim().max(200),
  description: z.string().trim().max(1_000),
  location: z.string().trim().max(80),
  headline: z.string().trim().max(160),
  availability: z.string().trim().max(80),
  portraitCaption: z.string().trim().max(120),
  bio: z.string().trim().max(1_500),
  services: z.string().trim().max(2_000),
});

export type SiteText = z.infer<typeof siteTextSchema>;
export const SITE_TEXT_FIELDS = Object.keys(
  siteTextSchema.shape,
) as (keyof SiteText)[];

export const defaultSiteText: Record<TranslatedLocale, SiteText> = {
  pt: {
    title: "Engenheiro de Software e de IA",
    description:
      "Portfólio de John Okyere, engenheiro de software e de IA que constrói sistemas de inteligência artificial, infraestrutura em nuvem e protocolos Web3. Atua entre Gana e Brasil e está disponível para projetos, consultoria e vagas em tempo integral.",
    location: "Gana e Brasil",
    headline:
      "Eu construo produtos de IA e on-chain que as pessoas realmente usam.",
    availability: "Aberto a novas vagas e projetos",
    portraitCaption: "Palestrando no ETH Enugu 2025",
    bio: "Desenho e desenvolvo **sistemas com IA** e **soluções on-chain** que resolvem problemas reais, com foco em desempenho e escalabilidade.",
    services: [
      "Produtos e agentes de IA | Assistentes, copilotos e agentes que transformam linguagem natural em ações reais, de operações na Sui a acesso à IA offline.",
      "Contratos inteligentes e DeFi | Protocolos de empréstimo, poupança e credenciais em Ethereum, Base, Avalanche e Sui, escritos em Solidity e Move.",
      "Aplicações web full-stack | Produtos rápidos e acessíveis com Next.js, TypeScript e Postgres, do primeiro rascunho à produção.",
      "Nuvem, segurança e ZK | Infraestrutura em nuvem, revisões de segurança e pesquisa em conhecimento zero para sistemas que precisam ser confiáveis.",
    ].join("\n"),
  },
  es: {
    title: "Ingeniero de Software e IA",
    description:
      "Portafolio de John Okyere, ingeniero de software e IA que construye sistemas de inteligencia artificial, infraestructura en la nube y protocolos Web3. Trabaja entre Ghana y Brasil y está disponible para proyectos, consultoría y puestos a tiempo completo.",
    location: "Ghana y Brasil",
    headline:
      "Construyo productos de IA y on-chain que la gente realmente usa.",
    availability: "Disponible para nuevos puestos y proyectos",
    portraitCaption: "Dando una charla en ETH Enugu 2025",
    bio: "Diseño y desarrollo **sistemas con IA** y **soluciones on-chain** que resuelven problemas reales, con foco en el rendimiento y la escalabilidad.",
    services: [
      "Productos y agentes de IA | Asistentes, copilotos y agentes que convierten el lenguaje natural en acciones reales, desde operar en Sui hasta acceso a IA sin conexión.",
      "Contratos inteligentes y DeFi | Protocolos de préstamos, ahorro y credenciales en Ethereum, Base, Avalanche y Sui, escritos en Solidity y Move.",
      "Aplicaciones web full-stack | Productos rápidos y accesibles con Next.js, TypeScript y Postgres, desde el primer boceto hasta producción.",
      "Nube, seguridad y ZK | Infraestructura en la nube, revisiones de seguridad e investigación en conocimiento cero para sistemas que deben ser confiables.",
    ].join("\n"),
  },
};

/** Fields a translation may leave empty: an empty value hides them in that language. */
export const OPTIONAL_SITE_TEXT: readonly (keyof SiteText)[] = [
  "availability",
  "portraitCaption",
];

/** Stored translation merged over the built-in one; empty or invalid fields fall back. */
export function resolveSiteText(
  locale: TranslatedLocale,
  stored: unknown,
): SiteText {
  const base = defaultSiteText[locale];
  if (!stored || typeof stored !== "object") return base;
  const parsed = siteTextSchema.partial().safeParse(stored);
  if (!parsed.success) return base;
  const out: SiteText = { ...base };
  for (const key of SITE_TEXT_FIELDS) {
    const value = parsed.data[key];
    // Optional fields may be saved empty on purpose (that hides them); others fall back
    if (value || (value === "" && OPTIONAL_SITE_TEXT.includes(key)))
      out[key] = value;
  }
  return out;
}

/** Site settings with the words swapped for one language. Links, images and name stay the same. */
export function applySiteText(
  settings: SiteSettings,
  text: SiteText,
): SiteSettings {
  return {
    ...settings,
    title: text.title,
    description: text.description,
    about: {
      ...settings.about,
      location: text.location,
      headline: text.headline,
      // Hidden in English (left empty in Settings) means hidden in every language
      availability: settings.about.availability ? text.availability : "",
      portraitCaption: settings.about.portraitCaption
        ? text.portraitCaption
        : "",
      bio: text.bio,
      services: text.services,
    },
  };
}

/** The English words from the main settings row, in the same shape as a translation. */
export function englishSiteText(site: SiteSettings): SiteText {
  return {
    title: site.title,
    description: site.description,
    location: site.about.location,
    headline: site.about.headline,
    availability: site.about.availability,
    portraitCaption: site.about.portraitCaption,
    bio: site.about.bio,
    services: site.about.services,
  };
}
