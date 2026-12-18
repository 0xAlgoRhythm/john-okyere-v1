import "server-only";
import type { Flat } from "@/lib/translate/core";
import {
  checkProvider,
  type ProviderCredentials,
  ProviderError,
  translateWith,
} from "@/lib/translate/providers";
import { getTranslationConfig } from "@/lib/translate/settings";

/** Translation errors shown to the admin (never contain a key). */
export class TranslationError extends ProviderError {}

/** True when the selected provider has a key (saved in admin or from an environment variable). */
export async function isTranslationConfigured(): Promise<boolean> {
  return Boolean((await getTranslationConfig()).credentials);
}

/** Translates `strings` with the selected provider (or the given credentials, for tests). */
export async function translateStrings(
  strings: Flat,
  language: "pt" | "es",
  {
    markdown = false,
    credentials,
  }: { markdown?: boolean; credentials?: ProviderCredentials } = {},
): Promise<Flat> {
  const creds = credentials ?? (await getTranslationConfig()).credentials;
  if (!creds) throw new TranslationError("no AI key yet (add one in Settings)");
  try {
    return await translateWith(creds, strings, language, { markdown });
  } catch (error) {
    if (error instanceof ProviderError)
      throw new TranslationError(`${creds.provider} ${error.message}`);
    throw error;
  }
}

/** Admin "Test connection" and "Save key": one word through the provider, null when it works. */
export async function testProvider(
  creds: ProviderCredentials,
): Promise<string | null> {
  return checkProvider(creds);
}
