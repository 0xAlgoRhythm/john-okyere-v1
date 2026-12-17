import "server-only"
import { z } from "zod"
import type { Flat } from "@/lib/translate/core"
import { type GeminiConfig, getGeminiConfig } from "@/lib/translate/settings"

/**
 * Google Gemini (free tier) through the REST generateContent endpoint.
 * Plain fetch on purpose: no SDK dependency runs on the server.
 * Docs: https://ai.google.dev/api/generate-content
 */

const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models"
const RETRY_DELAYS_MS = [4_000, 12_000, 30_000]

export type TargetLanguage = "pt" | "es"

const LANGUAGE_NAMES: Record<TargetLanguage, string> = {
	pt: "Brazilian Portuguese (pt-BR)",
	es: "Spanish, neutral for Latin America and Spain",
}

export class TranslationError extends Error {}

/** True when a Gemini API key is saved in admin or set as GEMINI_API_KEY. */
export async function isTranslationConfigured(): Promise<boolean> {
	return Boolean((await getGeminiConfig()).apiKey)
}

function instructions(language: TargetLanguage, markdown: boolean): string {
	return [
		`You translate the website of John Okyere, a software engineer (AI, Web3, cloud), from English into ${LANGUAGE_NAMES[language]}.`,
		"Write natural, professional text a recruiter would read, in the same first-person voice and tone. Do not add, drop or explain anything.",
		"Keep unchanged: names of people, companies, universities, products, projects, programmes and events; code; URLs; email addresses; numbers; and technical terms normally left in English (API, smart contract, blockchain, backend, DevOps and similar).",
		"Keep **double asterisks** and line breaks exactly where they are, around the translated words.",
		markdown
			? "The text is MDX: translate only the human-readable prose. Keep every Markdown symbol, heading marker, list marker, link target, image path, code block, inline code, HTML/JSX tag, component name and attribute exactly as written."
			: "",
		"The input is a JSON object. Return a JSON object with exactly the same keys, each value translated. Never translate the keys.",
	]
		.filter(Boolean)
		.join("\n")
}

interface GeminiResponse {
	candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; finishReason?: string }[]
	promptFeedback?: { blockReason?: string }
	error?: { message?: string; details?: { "@type"?: string; retryDelay?: string }[] }
}

function retryDelayFrom(body: GeminiResponse, attempt: number): number {
	const hint = body.error?.details?.find((d) => d.retryDelay)?.retryDelay
	const seconds = hint ? Number.parseFloat(hint) : Number.NaN
	if (Number.isFinite(seconds) && seconds > 0) return Math.min(seconds * 1000 + 500, 60_000)
	return RETRY_DELAYS_MS[attempt] ?? 30_000
}

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))

type Credentials = Pick<GeminiConfig, "apiKey" | "model">

async function callGemini(body: unknown, credentials: Credentials, retries = RETRY_DELAYS_MS.length): Promise<GeminiResponse> {
	const { apiKey, model } = credentials
	if (!apiKey) throw new TranslationError("No Gemini API key: add one in Settings")
	for (let attempt = 0; ; attempt++) {
		const response = await fetch(`${ENDPOINT}/${encodeURIComponent(model)}:generateContent`, {
			method: "POST",
			headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
			body: JSON.stringify(body),
			signal: AbortSignal.timeout(120_000),
		})
		const json = (await response.json().catch(() => ({}))) as GeminiResponse
		if (response.ok) return json
		const retryable = response.status === 429 || response.status >= 500
		if (!retryable || attempt >= retries) {
			throw new TranslationError(`Gemini answered ${response.status}: ${json.error?.message ?? "no details"}`)
		}
		await sleep(retryDelayFrom(json, attempt))
	}
}

/** Translates every value of `strings`; resolves to the same keys. */
export async function translateStrings(
	strings: Flat,
	language: TargetLanguage,
	{ markdown = false, credentials, retries }: { markdown?: boolean; credentials?: Credentials; retries?: number } = {},
): Promise<Flat> {
	const keys = Object.keys(strings)
	if (keys.length === 0) return {}
	const config = credentials ?? (await getGeminiConfig())
	const schema = {
		type: "object",
		properties: Object.fromEntries(keys.map((k) => [k, { type: "string" }])),
		required: keys,
		additionalProperties: false,
	}
	const response = await callGemini({
		systemInstruction: { parts: [{ text: instructions(language, markdown) }] },
		contents: [{ role: "user", parts: [{ text: JSON.stringify(strings) }] }],
		generationConfig: { responseMimeType: "application/json", responseJsonSchema: schema },
	}, config, retries)
	if (response.promptFeedback?.blockReason) {
		throw new TranslationError(`Gemini blocked the request (${response.promptFeedback.blockReason})`)
	}
	const candidate = response.candidates?.[0]
	const text = (candidate?.content?.parts ?? [])
		.filter((p) => !p.thought && typeof p.text === "string")
		.map((p) => p.text)
		.join("")
	if (candidate?.finishReason && candidate.finishReason !== "STOP") {
		throw new TranslationError(`Gemini stopped early (${candidate.finishReason})`)
	}
	let parsed: unknown
	try {
		parsed = JSON.parse(text)
	} catch {
		throw new TranslationError("Gemini returned text that is not JSON")
	}
	const result = z.record(z.string(), z.string()).safeParse(parsed)
	if (!result.success) throw new TranslationError("Gemini returned an unexpected shape")
	const out: Flat = {}
	for (const key of keys) if (typeof result.data[key] === "string") out[key] = result.data[key]
	return out
}

/**
 * Checks a key and model with one tiny translation. Resolves to null when it
 * works, else to a message for the admin (never containing the key).
 */
export async function testGeminiKey(credentials: Credentials): Promise<string | null> {
	try {
		const out = await translateStrings({ greeting: "Hello" }, "pt", { credentials, retries: 0 })
		return out.greeting ? null : "Gemini answered, but without a translation."
	} catch (error) {
		if (error instanceof TranslationError) return error.message
		if (error instanceof Error && error.name === "TimeoutError") return "Gemini did not answer in time."
		return "Could not reach Gemini."
	}
}
