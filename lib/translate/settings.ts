import "server-only"
import { eq } from "drizzle-orm"
import { z } from "zod"
import { getDb } from "@/lib/db"
import { settings } from "@/lib/db/schema"

/**
 * Translation settings, edited at /admin/settings. Stored in the settings table
 * and read straight from the database (never through the page cache), so the key
 * never ends up in cached page data. A GEMINI_API_KEY environment variable, when
 * set, wins over the key saved in admin.
 */
export const TRANSLATION_SETTINGS_KEY = "translation"

/** Free-tier text models, cheapest first. */
export const GEMINI_MODELS = [
	{ id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash-Lite (recommended: fast, highest free limits)" },
	{ id: "gemini-3.6-flash", label: "Gemini 3.6 Flash" },
	{ id: "gemini-3.8-flash", label: "Gemini 3.8 Flash (best wording, lower free limits)" },
	{ id: "gemini-2.5-flash-lite", label: "Gemini 2.5 Flash-Lite" },
] as const
export const DEFAULT_GEMINI_MODEL = GEMINI_MODELS[0].id

export const geminiKeyPattern = /^[\w-]{20,200}$/
export const geminiModelPattern = /^[\w.-]{1,60}$/

export const translationSettingsSchema = z.object({
	apiKey: z.union([z.literal(""), z.string().regex(geminiKeyPattern)]).default(""),
	model: z.string().regex(geminiModelPattern).default(DEFAULT_GEMINI_MODEL),
	/** Translate in the background on every save */
	auto: z.boolean().default(true),
})
export type TranslationSettings = z.infer<typeof translationSettingsSchema>

export async function readTranslationSettings(): Promise<TranslationSettings> {
	const db = await getDb()
	const [row] = await db.select().from(settings).where(eq(settings.key, TRANSLATION_SETTINGS_KEY))
	const parsed = translationSettingsSchema.safeParse(row?.value ?? {})
	return parsed.success ? parsed.data : translationSettingsSchema.parse({})
}

export interface GeminiConfig {
	apiKey: string | null
	model: string
	keySource: "env" | "admin" | null
	auto: boolean
}

export async function getGeminiConfig(): Promise<GeminiConfig> {
	const saved = await readTranslationSettings()
	const envKey = process.env.GEMINI_API_KEY?.trim()
	const envModel = process.env.GEMINI_MODEL?.trim()
	return {
		apiKey: envKey || saved.apiKey || null,
		model: envModel && geminiModelPattern.test(envModel) ? envModel : saved.model,
		keySource: envKey ? "env" : saved.apiKey ? "admin" : null,
		auto: saved.auto,
	}
}

/** Shown in admin instead of the key: only its last four characters. */
export function maskKey(key: string | null): string | null {
	return key ? `••••${key.slice(-4)}` : null
}
