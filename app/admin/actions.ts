"use server";

import { unlink } from "node:fs/promises";
import path from "node:path";
import { eq, sql } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { logActivity, resetAnalytics } from "@/lib/activity";
import {
  type FormState,
  isUniqueViolation,
  UUID_PATTERN,
} from "@/lib/admin/form-state";
import { blobStoreHost, isOwnMediaUrl } from "@/lib/admin/media-rules";
import {
  getDummyHash,
  hashPassword,
  validateNewPassword,
  verifyPassword,
} from "@/lib/auth/password";
import {
  beginLoginAttempt,
  createSession,
  destroyAllSessions,
  destroySession,
  getClientIp,
  markLoginSuccess,
  requireAdmin,
} from "@/lib/auth/session";
import { CONTACT_SETTINGS_KEY } from "@/lib/contact/config";
import {
  aboutPageKey,
  aboutPageSchema,
  resolveAboutPage,
} from "@/lib/content/about-page";
import {
  collections,
  entrySchema,
  formDataToRaw,
  isCollectionKey,
} from "@/lib/content/collections";
import { validateMdx } from "@/lib/content/mdx-pipeline";
import { CONTENT_TAG, getSiteSettings } from "@/lib/content/queries";
import {
  LINK_KEYS,
  SITE_SETTINGS_KEY,
  siteSettingsSchema,
} from "@/lib/content/site-settings";
import {
  englishSiteText,
  isTranslatedLocale,
  OPTIONAL_SITE_TEXT,
  SITE_TEXT_FIELDS,
  siteTextKey,
  siteTextSchema,
} from "@/lib/content/site-text";
import { tables } from "@/lib/content/tables";
import { getDb } from "@/lib/db";
import { admins, contactMessages, media, settings } from "@/lib/db/schema";
import { isLocale } from "@/lib/i18n/config";
import { LOGOS_KEY, logoOverrideSchema } from "@/lib/logos";
import {
  forgetMaintenance,
  MAINTENANCE_KEY,
  maintenanceSchema,
} from "@/lib/maintenance";
import { indexNowUrls, submitToIndexNow } from "@/lib/seo/indexnow";
import { testProvider } from "@/lib/translate/ai";
import { fingerprint, handEditedAbout } from "@/lib/translate/core";
import {
  PROVIDER_INFO,
  PROVIDERS,
  type Provider,
} from "@/lib/translate/providers";
import {
  deleteEntryTranslations,
  translateAboutPage,
  translateEntry,
  translatePending,
  translateQuietly,
  translateSiteText,
} from "@/lib/translate/service";
import {
  getTranslationConfig,
  readStoredKeys,
  TRANSLATION_KEYS_KEY,
  TRANSLATION_SETTINGS_KEY,
  translationSettingsSchema,
} from "@/lib/translate/settings";

function revalidateSite(): void {
  updateTag(CONTENT_TAG);
  revalidatePath("/", "layout");
}

/** Pages shown in every language: a change to settings or the About page touches all of them. */
const SHARED_PAGES = [
  "/",
  "/about",
  "/work",
  "/writing",
  "/research",
  "/contact",
];

/**
 * After the response is sent: first runs `translate` (automatic Portuguese and
 * Spanish, see lib/translate/service.ts), then tells IndexNow search engines
 * which pages changed (production only; see lib/seo/indexnow.ts).
 */
function announceChanges(
  paths: string[],
  englishOnly: string[] = [],
  translate?: () => Promise<void>,
): void {
  after(async () => {
    if (translate) await translateQuietly(translate);
    const site = await getSiteSettings();
    await submitToIndexNow(site.url, [
      ...indexNowUrls(site.url, paths),
      // Translated detail pages exist in every language once the translation is stored
      ...indexNowUrls(site.url, englishOnly, Boolean(translate)),
    ]);
  });
}

function text(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
}

function fieldErrorsFrom(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    out[key] ??= issue.message;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(256),
});

const GENERIC_LOGIN_ERROR = "Wrong email or password.";

export async function login(
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const parsed = loginSchema.safeParse({
    email: text(form, "email"),
    password: text(form, "password"),
  });
  if (!parsed.success) return { error: GENERIC_LOGIN_ERROR };
  const { email, password } = parsed.data;
  const ip = await getClientIp();

  const attempt = await beginLoginAttempt(email, ip);
  if (attempt.limited) {
    return {
      error: "Too many failed attempts. Wait 15 minutes and try again.",
    };
  }

  const db = await getDb();
  const [admin] = await db.select().from(admins).where(eq(admins.email, email));
  // Always run one hash so response time doesn't reveal whether the email exists
  const ok = await verifyPassword(
    password,
    admin?.passwordHash ?? (await getDummyHash()),
  );
  if (!ok || !admin) return { error: GENERIC_LOGIN_ERROR };
  await markLoginSuccess(attempt.id);

  await createSession(admin.id);
  redirect("/admin");
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect("/admin/login");
}

export async function changePassword(
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const admin = await requireAdmin();
  const current = text(form, "currentPassword");
  const next = text(form, "newPassword");
  if (next !== text(form, "confirmPassword"))
    return { fieldErrors: { confirmPassword: "Passwords do not match." } };
  const problem = validateNewPassword(next);
  if (problem) return { fieldErrors: { newPassword: problem } };

  const db = await getDb();
  const [row] = await db.select().from(admins).where(eq(admins.id, admin.id));
  if (!row || !(await verifyPassword(current, row.passwordHash))) {
    return { fieldErrors: { currentPassword: "Current password is wrong." } };
  }
  await db
    .update(admins)
    .set({ passwordHash: await hashPassword(next) })
    .where(eq(admins.id, admin.id));
  // Sign out everywhere else, then start a fresh session here
  await destroyAllSessions(admin.id);
  await createSession(admin.id);
  return { success: "Password changed. Other devices were signed out." };
}

// ---------------------------------------------------------------------------
// Content entries
// ---------------------------------------------------------------------------

export async function saveEntry(
  collection: string,
  id: string | null,
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  await requireAdmin();
  if (!isCollectionKey(collection) || (id !== null && !UUID_PATTERN.test(id)))
    return { error: "Unknown entry." };
  const def = collections[collection];

  const parsed = entrySchema(def).safeParse(formDataToRaw(def, form));
  if (!parsed.success)
    return {
      error: "Fix the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  const data = parsed.data;

  if (typeof data.body === "string" && data.body.trim()) {
    const mdxError = validateMdx(data.body);
    if (mdxError)
      return {
        error: "The body has an MDX error.",
        fieldErrors: { body: mdxError },
      };
  }

  const db = await getDb();
  const table = tables[collection];
  let savedId = id;
  try {
    if (id) {
      // Row shape was validated by entrySchema(def); `tables[key]` is a union, so TS cannot narrow it
      const rows = await db
        .update(table)
        .set(data as never)
        .where(eq(table.id, id))
        .returning({ id: table.id });
      if (rows.length === 0) return { error: "This entry no longer exists." };
    } else {
      // Row shape was validated by entrySchema(def); `tables[key]` is a union, so TS cannot narrow it
      const [row] = await db
        .insert(table)
        .values(data as never)
        .returning({ id: table.id });
      savedId = row.id;
    }
  } catch (error: unknown) {
    if (isUniqueViolation(error))
      return { fieldErrors: { slug: "Another entry already uses this slug." } };
    throw error;
  }

  revalidateSite();
  await logActivity(
    "content",
    `${collection} saved: ${typeof data.title === "string" ? data.title : (data.slug ?? savedId)}`,
  );
  const slugValue = typeof data.slug === "string" ? data.slug : "";
  const detail = slugValue && def.publicPath ? def.publicPath(slugValue) : null;
  const listing = detail
    ? detail.slice(0, detail.lastIndexOf("/")) || "/"
    : null;
  const entryId = savedId;
  announceChanges(
    listing ? ["/", listing] : ["/"],
    detail && data.draft !== true ? [detail] : [],
    entryId ? () => translateEntry(collection, entryId) : undefined,
  );
  redirect(`/admin/${collection}/${savedId}?saved=1`);
}

export async function deleteEntry(
  collection: string,
  id: string,
): Promise<void> {
  await requireAdmin();
  if (!isCollectionKey(collection) || !UUID_PATTERN.test(id))
    throw new Error("Unknown entry.");
  const db = await getDb();
  const table = tables[collection];
  await db.delete(table).where(eq(table.id, id));
  await deleteEntryTranslations(collection, id);
  revalidateSite();
  redirect(`/admin/${collection}?deleted=1`);
}

/** Owner only: erases every visitor and page-view count, so counting starts from zero. */
export async function resetAnalyticsAction(): Promise<void> {
  const denied = await ownerOnly();
  if (denied) return;
  await resetAnalytics();
  await logActivity("settings", "Visitor and page-view counts reset");
  revalidatePath("/admin");
}

// ---------------------------------------------------------------------------
// Site settings
// ---------------------------------------------------------------------------

export async function saveSettings(
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const denied = await ownerOnly();
  if (denied) return denied;
  const parsed = siteSettingsSchema.safeParse({
    name: text(form, "name"),
    title: text(form, "title"),
    description: text(form, "description"),
    url: text(form, "url"),
    ogImage: text(form, "ogImage"),
    links: Object.fromEntries(
      LINK_KEYS.map((k) => [k, text(form, `links.${k}`)]),
    ),
    about: {
      headline: text(form, "about.headline"),
      availability: text(form, "about.availability"),
      services: text(form, "about.services"),
      portrait: text(form, "about.portrait"),
      portraitCaption: text(form, "about.portraitCaption"),
      bio: text(form, "about.bio"),
      location: text(form, "about.location"),
      highlightLabel: text(form, "about.highlightLabel"),
      highlightQuote: text(form, "about.highlightQuote"),
    },
    seo: {
      googleVerification: text(form, "seo.googleVerification"),
      bingVerification: text(form, "seo.bingVerification"),
    },
  });
  if (!parsed.success)
    return {
      error: "Fix the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };

  if (await isStale(SITE_SETTINGS_KEY, form)) return STALE;
  const version = await storeSetting(SITE_SETTINGS_KEY, parsed.data);
  revalidateSite();
  await logActivity("settings", "Site settings saved");
  announceChanges(SHARED_PAGES, [], async () => {
    await translateSiteText("pt");
    await translateSiteText("es");
  });
  return { success: "Settings saved.", version };
}

// ---------------------------------------------------------------------------
// About page
// ---------------------------------------------------------------------------

/** Rebuilds a repeated group ("story.0.title", "story.1.title", ...) in index order. */
function rows<K extends string>(
  form: FormData,
  prefix: string,
  fields: readonly K[],
): Record<K, string>[] {
  const pattern = new RegExp(`^${prefix}\\.(\\d{1,2})\\.`);
  const indexes = new Set<number>();
  for (const key of form.keys()) {
    const match = pattern.exec(key);
    if (match) indexes.add(Number(match[1]));
  }
  return [...indexes]
    .sort((a, b) => a - b)
    .map(
      (i) =>
        Object.fromEntries(
          fields.map((f) => [f, text(form, `${prefix}.${i}.${f}`)]),
        ) as Record<K, string>,
    );
}

export async function saveAboutPage(
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  await requireAdmin();
  const lang = text(form, "lang") || "en";
  if (!isLocale(lang)) return { error: "Unknown language." };
  const parsed = aboutPageSchema.safeParse({
    headline: text(form, "headline"),
    intro: text(form, "intro"),
    portrait: text(form, "portrait"),
    story: rows(form, "story", [
      "period",
      "title",
      "text",
      "image",
      "caption",
    ] as const),
    education: rows(form, "education", [
      "school",
      "credential",
      "period",
      "detail",
    ] as const),
    showGallery: form.get("showGallery") === "on",
  });
  if (!parsed.success)
    return {
      error: "Fix the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };

  if (lang !== "en") {
    // Translations keep the English structure; only the wording is stored, with
    // fingerprints so these corrections survive until their English changes
    const [englishRow] = await (await getDb())
      .select()
      .from(settings)
      .where(eq(settings.key, aboutPageKey("en")));
    const english = resolveAboutPage(englishRow?.value);
    const { about, sources } = handEditedAbout(english, parsed.data);
    const checked = aboutPageSchema.safeParse(about);
    if (!checked.success)
      return {
        error: "Fix the highlighted fields.",
        fieldErrors: fieldErrorsFrom(checked.error),
      };
    if (await isStale(aboutPageKey(lang), form)) return STALE;
    const version = await storeSetting(aboutPageKey(lang), checked.data);
    await storeSetting(`tr-src:${aboutPageKey(lang)}`, sources);
    revalidateSite();
    announceChanges(["/about"]);
    return { success: "About page saved.", version };
  }

  if (await isStale(aboutPageKey(lang), form)) return STALE;
  const version = await storeSetting(aboutPageKey(lang), parsed.data);
  revalidateSite();
  await logActivity("content", "About page saved");
  announceChanges(
    ["/about"],
    [],
    lang === "en"
      ? async () => {
          await translateAboutPage("pt");
          await translateAboutPage("es");
        }
      : undefined,
  );
  return { success: "About page saved.", version };
}

// ---------------------------------------------------------------------------
// Translations of the site text (Portuguese, Spanish)
// ---------------------------------------------------------------------------

export async function saveSiteText(
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  await requireAdmin();
  const lang = text(form, "lang");
  if (!isTranslatedLocale(lang)) return { error: "Unknown language." };
  const parsed = siteTextSchema.safeParse(
    Object.fromEntries(SITE_TEXT_FIELDS.map((k) => [k, text(form, k)])),
  );
  if (!parsed.success)
    return {
      error: "Fix the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  // Only availability and the portrait caption may be left empty (empty hides them)
  const missing: Record<string, string> = {};
  for (const key of SITE_TEXT_FIELDS) {
    if (!OPTIONAL_SITE_TEXT.includes(key) && !parsed.data[key].trim())
      missing[key] = "Write a translation here, or copy the English.";
  }
  if (Object.keys(missing).length)
    return { error: "Fix the highlighted fields.", fieldErrors: missing };

  const site = await getSiteSettings();
  const english = englishSiteText(site);
  // Fingerprints of the English each correction translates, so the AI keeps them
  const sources = Object.fromEntries(
    SITE_TEXT_FIELDS.filter(
      (k) => parsed.data[k] && parsed.data[k] !== english[k] && english[k],
    ).map((k) => [k, fingerprint(english[k])]),
  );
  if (await isStale(siteTextKey(lang), form)) return STALE;
  const version = await storeSetting(siteTextKey(lang), parsed.data);
  await storeSetting(`tr-src:${siteTextKey(lang)}`, sources);
  revalidateSite();
  announceChanges(SHARED_PAGES);
  return { success: "Translation saved.", version };
}

// ---------------------------------------------------------------------------
// Media library
// ---------------------------------------------------------------------------

const mediaSchema = z.object({
  url: z
    .string()
    .max(2_000)
    .refine(
      (url) =>
        isOwnMediaUrl(url, blobStoreHost(process.env.BLOB_READ_WRITE_TOKEN)),
      "Not an uploaded file.",
    ),
  pathname: z.string().min(1).max(500),
  contentType: z.string().max(100).nullable(),
  size: z.number().int().nonnegative().nullable(),
});

/** Called by the browser after a direct-to-Blob upload finishes. */
export async function registerMedia(
  input: z.input<typeof mediaSchema>,
): Promise<void> {
  await requireAdmin();
  const data = mediaSchema.parse(input);
  const db = await getDb();
  await db.insert(media).values(data).onConflictDoNothing();
  revalidatePath("/admin/media");
}

export async function deleteMedia(id: string): Promise<void> {
  await requireAdmin();
  if (!UUID_PATTERN.test(id)) throw new Error("Unknown file.");
  const db = await getDb();
  const [row] = await db.select().from(media).where(eq(media.id, id));
  if (!row) return;

  if (row.url.startsWith("/uploads/")) {
    // Local dev uploads: only ever delete a plain file name inside public/uploads
    const file = path.basename(row.url);
    await unlink(path.join(process.cwd(), "public", "uploads", file)).catch(
      () => undefined,
    );
  } else if (
    isOwnMediaUrl(row.url, blobStoreHost(process.env.BLOB_READ_WRITE_TOKEN))
  ) {
    const { del } = await import("@vercel/blob");
    await del(row.url);
  }
  await db.delete(media).where(eq(media.id, id));
  revalidatePath("/admin/media");
}

/**
 * "Translate now" on /admin/translations: works through everything not yet
 * translated (or changed since) for up to about four minutes per click.
 */
export async function runTranslations(
  _prev: FormState,
  _form: FormData,
): Promise<FormState> {
  await requireAdmin();
  const result = await translatePending(Date.now() + 240_000);
  revalidatePath("/admin/translations");
  if (result.error && result.translated === 0)
    return { error: `Nothing was translated: ${result.error}` };
  const done = `Translated ${result.translated} item${result.translated === 1 ? "" : "s"}.`;
  if (result.error)
    return {
      error: `${done} Stopped early: ${result.error}. Click again in a minute to continue.`,
    };
  return {
    success:
      result.remaining > 0
        ? `${done} ${result.remaining} left: click again to continue.`
        : `${done} Everything is translated.`,
  };
}

const NOT_OWNER: FormState = {
  error:
    "Only an owner can change this. If your role just changed, reload the page.",
};

/** For owner-only forms: null when allowed, otherwise the message to show. */
async function ownerOnly(): Promise<FormState | null> {
  const admin = await requireAdmin();
  return admin.role === "owner" ? null : NOT_OWNER;
}

async function storeSetting(key: string, value: unknown): Promise<string> {
  const db = await getDb();
  const now = new Date();
  await db
    .insert(settings)
    .values({ key, value, updatedAt: now })
    .onConflictDoUpdate({
      target: settings.key,
      set: { value, updatedAt: now },
    });
  return now.toISOString();
}

const STALE: FormState = {
  error:
    "This page was changed after you opened it (by another save or a translation). Reload the page to get the latest version, then make your change again.",
};

/**
 * Refuses a save made from a form opened before the record last changed, so an
 * old form cannot silently overwrite newer work. Forms send the version they loaded.
 */
async function isStale(key: string, form: FormData): Promise<boolean> {
  if (!form.has("version")) return false;
  const db = await getDb();
  const [row] = await db
    .select({ updatedAt: settings.updatedAt })
    .from(settings)
    .where(eq(settings.key, key));
  return text(form, "version") !== (row ? row.updatedAt.toISOString() : "");
}

/**
 * Settings → Translation: provider, model per provider, automatic translation and
 * one key per provider (write-only). A key typed in is tested with its provider
 * before it is saved; leaving the box empty keeps the saved key.
 */
export async function saveTranslationSettings(
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const denied = await ownerOnly();
  if (denied) return denied;
  const provider = text(form, "provider") as Provider;
  if (!PROVIDERS.includes(provider))
    return { error: "Choose one of the listed providers." };
  const keys = await readStoredKeys();
  const typed: Partial<Record<Provider, string>> = {};
  const fieldErrors: Record<string, string> = {};
  for (const p of PROVIDERS) {
    const value = text(form, `key.${p}`).trim();
    if (!value) continue;
    if (!PROVIDER_INFO[p].keyPattern.test(value))
      fieldErrors[`key.${p}`] =
        `That is not a ${PROVIDER_INFO[p].label} key. ${PROVIDER_INFO[p].keyHint}.`;
    else typed[p] = value;
  }
  if (Object.keys(fieldErrors).length) return { fieldErrors };

  const models = Object.fromEntries(
    PROVIDERS.map((p) => [
      p,
      text(form, `model.${p}`) || PROVIDER_INFO[p].models[0]?.id,
    ]),
  );
  const parsed = translationSettingsSchema.safeParse({
    provider,
    models,
    auto: form.get("auto") === "on",
  });
  if (!parsed.success)
    return { error: "Choose one of the listed models and try again." };

  // Keys: removed, replaced or kept
  const nextKeys: Record<string, string> = { ...keys };
  for (const p of PROVIDERS) {
    if (form.get(`remove.${p}`) === "on") delete nextKeys[p];
  }
  // Test each typed key with its own provider before saving it
  for (const p of PROVIDERS) {
    const key = typed[p];
    if (!key) continue;
    const problem = await testProvider({
      provider: p,
      apiKey: key,
      model: parsed.data.models[p],
    });
    if (problem)
      return {
        fieldErrors: {
          [`key.${p}`]: `Not saved. ${PROVIDER_INFO[p].label} said: ${problem}.`,
        },
      };
    nextKeys[p] = key;
  }

  await storeSetting(TRANSLATION_SETTINGS_KEY, parsed.data);
  await logActivity(
    "settings",
    `Translation: ${parsed.data.provider}${Object.keys(typed).length ? ", key updated" : ""}`,
  );
  await storeSetting(TRANSLATION_KEYS_KEY, nextKeys);
  revalidatePath("/admin/settings");
  revalidatePath("/admin/translations");
  return {
    success: Object.keys(typed).length
      ? "Key checked and saved. Translation settings saved."
      : "Translation settings saved.",
  };
}

/** Settings → Translation → "Test connection": one word through the selected provider. */
export async function testTranslation(
  _prev: FormState,
  _form: FormData,
): Promise<FormState> {
  const denied = await ownerOnly();
  if (denied) return denied;
  const config = await getTranslationConfig();
  if (!config.credentials)
    return { error: "Add a key for the selected provider first." };
  const problem = await testProvider(config.credentials);
  return problem
    ? { error: `${PROVIDER_INFO[config.provider].label} said: ${problem}.` }
    : {
        success: `Connected: ${PROVIDER_INFO[config.provider].label} (${config.credentials.model}) translated a test word.`,
      };
}

/** Settings → Maintenance mode. Takes effect within about 10 seconds on every server. */
export async function saveMaintenance(
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const denied = await ownerOnly();
  if (denied) return denied;
  const parsed = maintenanceSchema.safeParse({
    enabled: form.get("enabled") === "on",
    message: text(form, "message"),
  });
  if (!parsed.success)
    return { fieldErrors: { message: "Keep the note under 300 characters." } };
  await storeSetting(MAINTENANCE_KEY, parsed.data);
  await logActivity(
    "maintenance",
    parsed.data.enabled
      ? "Maintenance mode switched on"
      : "Maintenance mode switched off",
  );
  forgetMaintenance();
  revalidatePath("/admin", "layout");
  return {
    success: parsed.data.enabled
      ? "Maintenance mode is on. Visitors now see the “back soon” page; you still see the site while signed in."
      : "Maintenance mode is off. The site is live again.",
  };
}

/** Admin → Logos: the logo shown for each company, school and brand. */
export async function saveLogos(
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  await requireAdmin();
  const count = Math.min(Number(text(form, "count")) || 0, 200);
  const found: unknown[] = [];
  const fieldErrors: Record<string, string> = {};
  for (let i = 0; i < count; i++) {
    const logo = text(form, `logo-${i}`).trim();
    if (!logo) continue;
    const item = {
      name: text(form, `name-${i}`),
      logo,
      dark: form.get(`dark-${i}`) === "on",
    };
    const parsed = logoOverrideSchema.safeParse(item);
    if (parsed.success) found.push(parsed.data);
    else
      fieldErrors[`logo-${i}`] =
        parsed.error.issues[0]?.message ?? "Check this address.";
  }
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };
  await storeSetting(LOGOS_KEY, found);
  revalidateSite();
  await logActivity("content", `Logos saved (${found.length} custom)`);
  return {
    success:
      found.length > 0
        ? `Saved ${found.length} custom logo${found.length === 1 ? "" : "s"}. Everything else keeps its built-in logo.`
        : "Saved. All logos use the built-in files.",
  };
}
/** Messages: mark a contact message read or unread. */
export async function markMessageRead(form: FormData): Promise<void> {
  await requireAdmin();
  const id = text(form, "id");
  if (!UUID_PATTERN.test(id)) throw new Error("Unknown message.");
  const db = await getDb();
  await db
    .update(contactMessages)
    .set({ read: text(form, "read") === "1" })
    .where(eq(contactMessages.id, id));
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
}

/** Settings → Contact messages: which sender goes first. */
export async function saveContactProvider(
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const denied = await ownerOnly();
  if (denied) return denied;
  const provider = text(form, "provider");
  if (provider !== "resend" && provider !== "web3forms")
    return { error: "Choose Resend or Web3Forms." };
  await storeSetting(CONTACT_SETTINGS_KEY, { provider });
  revalidatePath("/admin/settings");
  await logActivity("settings", `Contact emails now go through ${provider}`);
  return { success: `Contact messages will use ${provider} first.` };
}

// ---------------------------------------------------------------------------
// Users: owners add managers (or other owners), change roles, reset passwords
// ---------------------------------------------------------------------------

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Users page: create an account with a temporary password the person changes after signing in. */
export async function createUser(
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const owner = await requireAdmin();
  if (owner.role !== "owner") return NOT_OWNER;
  const email = text(form, "email").trim().toLowerCase();
  const name = text(form, "name").trim().slice(0, 100);
  const role = text(form, "role") === "owner" ? "owner" : "manager";
  const password = text(form, "password");
  const fieldErrors: Record<string, string> = {};
  if (!EMAIL_PATTERN.test(email) || email.length > 200)
    fieldErrors.email = "Enter a valid email address.";
  const problem = validateNewPassword(password);
  if (problem) fieldErrors.password = problem;
  if (Object.keys(fieldErrors).length) return { fieldErrors };

  const db = await getDb();
  try {
    await db.insert(admins).values({
      email,
      name,
      role,
      passwordHash: await hashPassword(password),
    });
  } catch (error) {
    if (isUniqueViolation(error))
      return { fieldErrors: { email: "Someone already uses this email." } };
    throw error;
  }
  await logActivity("settings", `${owner.email} added ${email} as ${role}`);
  revalidatePath("/admin/users");
  return {
    success: `${email} can now sign in at /admin/login with the password you set. Ask them to change it under Settings.`,
  };
}

/** Users page: change someone's role. The last owner cannot be demoted. */
export async function changeUserRole(
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const owner = await requireAdmin();
  if (owner.role !== "owner") return NOT_OWNER;
  const id = text(form, "id");
  const role = text(form, "role") === "owner" ? "owner" : "manager";
  if (!UUID_PATTERN.test(id)) return { error: "Unknown user." };
  const db = await getDb();
  // Lock the owner rows so two changes at once cannot leave the site without an owner
  const result = await db.transaction(async (tx) => {
    await tx.execute(
      sql`select id from admins where role = 'owner' for update`,
    );
    const [target] = await tx
      .select({ role: admins.role, email: admins.email })
      .from(admins)
      .where(eq(admins.id, id));
    if (!target) return { error: "That user no longer exists." } as FormState;
    if (target.role === role)
      return {
        success: `${target.email} is already ${role === "owner" ? "an owner" : "a manager"}.`,
      } as FormState;
    if (target.role === "owner" && role === "manager") {
      const owners = await tx
        .select({ id: admins.id })
        .from(admins)
        .where(eq(admins.role, "owner"));
      if (owners.length <= 1)
        return {
          error: "Keep at least one owner. Make someone else an owner first.",
        } as FormState;
    }
    await tx.update(admins).set({ role }).where(eq(admins.id, id));
    return {
      success: `${target.email} is now ${role === "owner" ? "an owner" : "a manager"}.`,
      email: target.email,
    } as FormState & { email?: string };
  });
  if (result.success && "email" in result) {
    await logActivity(
      "settings",
      `${owner.email} made ${String(result.email)} ${role}`,
    );
    revalidatePath("/admin/users");
    return { success: result.success };
  }
  return result;
}

/** Users page: remove an account (signs it out everywhere). Not yourself, not the last owner. */
export async function removeUser(
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const owner = await requireAdmin();
  if (owner.role !== "owner") return NOT_OWNER;
  const id = text(form, "id");
  if (!UUID_PATTERN.test(id)) return { error: "Unknown user." };
  if (id === owner.id) return { error: "You cannot remove your own account." };
  const db = await getDb();
  const result = await db.transaction(async (tx) => {
    await tx.execute(
      sql`select id from admins where role = 'owner' for update`,
    );
    const [target] = await tx
      .select({ role: admins.role, email: admins.email })
      .from(admins)
      .where(eq(admins.id, id));
    if (!target) return { error: "That user no longer exists." } as FormState;
    if (target.role === "owner") {
      const owners = await tx
        .select({ id: admins.id })
        .from(admins)
        .where(eq(admins.role, "owner"));
      if (owners.length <= 1)
        return { error: "Keep at least one owner." } as FormState;
    }
    await tx.delete(admins).where(eq(admins.id, id));
    return { success: `${target.email} was removed.` } as FormState;
  });
  if (result.success) {
    await logActivity("settings", `${owner.email}: ${result.success}`);
    revalidatePath("/admin/users");
  }
  return result;
}

/** Users page: set a new temporary password for someone and sign them out. */
export async function resetUserPassword(
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const owner = await requireAdmin();
  if (owner.role !== "owner") return NOT_OWNER;
  const id = text(form, "id");
  if (!UUID_PATTERN.test(id)) return { error: "Unknown user." };
  const password = text(form, "password");
  const problem = validateNewPassword(password);
  if (problem) return { fieldErrors: { password: problem } };
  const db = await getDb();
  const [target] = await db
    .update(admins)
    .set({ passwordHash: await hashPassword(password) })
    .where(eq(admins.id, id))
    .returning({ email: admins.email });
  if (!target) return { error: "Unknown user." };
  await destroyAllSessions(id);
  await logActivity(
    "settings",
    `${owner.email} reset the password for ${target.email}`,
  );
  return {
    success: `New password set for ${target.email}. They have been signed out.`,
  };
}
