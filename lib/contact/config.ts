import "server-only";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { CONTACT_PROVIDERS, type ContactProvider } from "@/lib/contact/send";
import { getDb } from "@/lib/db";
import { settings } from "@/lib/db/schema";

/** Settings row `contact`: which sender goes first (the other one is the fallback). */
export const CONTACT_SETTINGS_KEY = "contact";

const contactSettingsSchema = z.object({
  provider: z.enum(CONTACT_PROVIDERS).optional(),
});

export interface ContactConfig {
  primary: ContactProvider;
  /** Used when the primary sender fails */
  fallback: ContactProvider | null;
  resendFrom: string;
  resendKey: string | null;
  web3formsKey: string | null;
}

export async function readContactProvider(): Promise<ContactProvider | null> {
  const db = await getDb();
  const [row] = await db
    .select()
    .from(settings)
    .where(eq(settings.key, CONTACT_SETTINGS_KEY));
  const parsed = contactSettingsSchema.safeParse(row?.value ?? {});
  return parsed.success ? (parsed.data.provider ?? null) : null;
}

export async function getContactConfig(): Promise<ContactConfig> {
  const resendKey = process.env.RESEND_API_KEY?.trim() || null;
  const web3formsKey =
    process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY?.trim() || null;
  const chosen =
    (await readContactProvider()) ?? (resendKey ? "resend" : "web3forms");
  const primary: ContactProvider =
    chosen === "resend" && !resendKey && web3formsKey ? "web3forms" : chosen;
  const other: ContactProvider = primary === "resend" ? "web3forms" : "resend";
  const hasOther =
    other === "resend" ? Boolean(resendKey) : Boolean(web3formsKey);
  return {
    primary,
    fallback: hasOther ? other : null,
    resendFrom:
      process.env.RESEND_FROM?.trim() || "John Okyere <hello@johnokyere.xyz>",
    resendKey,
    web3formsKey,
  };
}
