import "server-only";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { settings } from "@/lib/db/schema";
import {
  MODEL_PATTERN,
  PROVIDER_INFO,
  PROVIDERS,
  type Provider,
  type ProviderCredentials,
} from "@/lib/translate/providers";

/**
 * Translation settings, edited at /admin/settings.
 *   `translation`      provider, model per provider, automatic on save (not secret)
 *   `translation-keys` one API key per provider (secret: never sent to the browser,
 *                      only the last four characters are shown)
 * Both are read straight from the database, never through the page cache.
 * An environment variable (GEMINI_API_KEY, OPENAI_API_KEY, ANTHROPIC_API_KEY) wins
 * over the key saved in admin for that provider.
 */
export const TRANSLATION_SETTINGS_KEY = "translation";
export const TRANSLATION_KEYS_KEY = "translation-keys";

export const DEFAULT_PROVIDER: Provider = "gemini";

const modelsSchema = z.object(
  Object.fromEntries(
    PROVIDERS.map((p) => [
      p,
      z
        .string()
        .regex(MODEL_PATTERN)
        .default(PROVIDER_INFO[p].models[0]?.id ?? ""),
    ]),
  ) as Record<Provider, z.ZodDefault<z.ZodString>>,
);

export const translationSettingsSchema = z.object({
  provider: z.enum(PROVIDERS).default(DEFAULT_PROVIDER),
  models: modelsSchema.default({} as never),
  /** Translate in the background on every save */
  auto: z.boolean().default(true),
});
export type TranslationSettings = z.infer<typeof translationSettingsSchema>;

const keysSchema = z.object({
  gemini: z.string().optional(),
  openai: z.string().optional(),
  anthropic: z.string().optional(),
});
export type StoredKeys = z.infer<typeof keysSchema>;

const ENV_KEY: Record<Provider, string> = {
  gemini: "GEMINI_API_KEY",
  openai: "OPENAI_API_KEY",
  anthropic: "ANTHROPIC_API_KEY",
};

async function readRow(key: string): Promise<unknown> {
  const db = await getDb();
  const [row] = await db.select().from(settings).where(eq(settings.key, key));
  return row?.value;
}

export async function readTranslationSettings(): Promise<TranslationSettings> {
  const parsed = translationSettingsSchema.safeParse(
    (await readRow(TRANSLATION_SETTINGS_KEY)) ?? {},
  );
  return parsed.success ? parsed.data : translationSettingsSchema.parse({});
}

/** Keys saved in admin. A key saved by the first Gemini-only version still counts as the Gemini key. */
export async function readStoredKeys(): Promise<StoredKeys> {
  const raw = (await readRow(TRANSLATION_KEYS_KEY)) as
    | Record<string, unknown>
    | undefined;
  const parsed = keysSchema.safeParse(raw ?? {});
  const keys = parsed.success ? parsed.data : {};
  const legacy = (await readRow(TRANSLATION_SETTINGS_KEY)) as
    | { apiKey?: unknown }
    | undefined;
  if (!keys.gemini && typeof legacy?.apiKey === "string" && legacy.apiKey)
    keys.gemini = legacy.apiKey;
  return keys;
}

export function envKey(provider: Provider): string | null {
  return process.env[ENV_KEY[provider]]?.trim() || null;
}

export interface TranslationConfig {
  provider: Provider;
  auto: boolean;
  /** The key the selected provider will use, or null when none is set */
  credentials: ProviderCredentials | null;
  keySource: "env" | "admin" | null;
  /** Per provider: masked key and where it comes from, for the admin screen */
  keys: Record<
    Provider,
    { masked: string | null; source: "env" | "admin" | null }
  >;
  models: Record<Provider, string>;
}

export function maskKey(key: string | null): string | null {
  return key ? `••••${key.slice(-4)}` : null;
}

export async function getTranslationConfig(): Promise<TranslationConfig> {
  const [saved, stored] = await Promise.all([
    readTranslationSettings(),
    readStoredKeys(),
  ]);
  const keys = Object.fromEntries(
    PROVIDERS.map((p) => {
      const fromEnv = envKey(p);
      const fromAdmin = stored[p] ?? null;
      const value = fromEnv ?? fromAdmin;
      return [
        p,
        {
          masked: maskKey(value),
          source: fromEnv ? "env" : fromAdmin ? "admin" : null,
        },
      ];
    }),
  ) as TranslationConfig["keys"];
  const envModel = (p: Provider): string | undefined => {
    const v = process.env[`${p.toUpperCase()}_MODEL`]?.trim();
    return v && MODEL_PATTERN.test(v) ? v : undefined;
  };
  const models = Object.fromEntries(
    PROVIDERS.map((p) => [p, envModel(p) ?? saved.models[p]]),
  ) as Record<Provider, string>;
  const apiKey = envKey(saved.provider) ?? stored[saved.provider] ?? null;
  return {
    provider: saved.provider,
    auto: saved.auto,
    credentials: apiKey
      ? { provider: saved.provider, apiKey, model: models[saved.provider] }
      : null,
    keySource: keys[saved.provider].source,
    keys,
    models,
  };
}
