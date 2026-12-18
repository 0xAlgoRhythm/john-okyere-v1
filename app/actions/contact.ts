"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { logActivity } from "@/lib/activity";
import { getContactConfig } from "@/lib/contact/config";
import {
  type ContactInput,
  type ContactProvider,
  contactInputSchema,
  sendViaResend,
  sendViaWeb3Forms,
} from "@/lib/contact/send";
import { getSiteSettings } from "@/lib/content/queries";
import { getDb } from "@/lib/db";
import { contactMessages } from "@/lib/db/schema";
import { LOCALES } from "@/lib/i18n/config";

export interface ContactResult {
  ok: boolean;
  /** "invalid" | "send-failed": the page shows its own translated text */
  error?: "invalid" | "send-failed";
  fieldErrors?: Partial<Record<keyof ContactInput, string>>;
}

function field(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
}

/**
 * Public: contact form. Saves the message (admin → Messages), then emails it to
 * hello@johnokyere.xyz through the chosen sender, falling back to the other one.
 */
export async function sendContactMessage(
  _prev: ContactResult,
  form: FormData,
): Promise<ContactResult> {
  const parsed = contactInputSchema.safeParse({
    name: field(form, "name"),
    email: field(form, "email"),
    message: field(form, "message"),
    company: field(form, "company"),
    website: field(form, "website"),
  });
  if (!parsed.success) {
    const fieldErrors: ContactResult["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof ContactInput;
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, error: "invalid", fieldErrors };
  }
  // Honeypot filled in: pretend it worked, send nothing
  if (parsed.data.website) return { ok: true };

  const langValue = field(form, "lang");
  const lang = (LOCALES as readonly string[]).includes(langValue)
    ? langValue
    : "en";
  const site = await getSiteSettings();
  const config = await getContactConfig();
  // The company is kept with the message (there is no separate column for it)
  const input = parsed.data.company
    ? {
        ...parsed.data,
        message: `Company or project: ${parsed.data.company}\n\n${parsed.data.message}`,
      }
    : parsed.data;

  const db = await getDb();
  const [saved] = await db
    .insert(contactMessages)
    .values({
      name: input.name,
      email: input.email,
      message: input.message,
      lang,
      via: config.primary,
    })
    .returning({ id: contactMessages.id });

  const attempt = async (provider: ContactProvider): Promise<boolean> => {
    try {
      if (provider === "resend") {
        return config.resendKey
          ? await sendViaResend(
              { ...input, lang, siteUrl: site.url },
              config.resendKey,
              config.resendFrom,
            )
          : false;
      }
      return config.web3formsKey
        ? await sendViaWeb3Forms({ ...input, lang }, config.web3formsKey)
        : false;
    } catch {
      return false;
    }
  };

  let delivered = await attempt(config.primary);
  let via: ContactProvider = config.primary;
  if (!delivered && config.fallback) {
    delivered = await attempt(config.fallback);
    via = config.fallback;
  }
  if (saved) {
    await db
      .update(contactMessages)
      .set({ delivered, via })
      .where(eq(contactMessages.id, saved.id));
  }
  await logActivity(
    "contact",
    `${input.name} sent a message (${lang.toUpperCase()})`,
  );
  revalidatePath("/admin/messages");

  // Once saved, the message has been received: it is in admin → Messages even if
  // no email went out (delivered stays false there, marked "not emailed")
  if (!saved) return { ok: false, error: "send-failed" };
  return { ok: true };
}
