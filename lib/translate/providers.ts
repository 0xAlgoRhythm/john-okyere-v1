import "server-only";
import { z } from "zod";
import type { Flat } from "@/lib/translate/core";

/**
 * One interface, three AI providers. Each is called with plain fetch against its
 * public REST API (no SDKs, so no extra packages run on the server).
 *   gemini     https://ai.google.dev/api/generate-content   (x-goog-api-key)
 *   openai     https://platform.openai.com/docs/api-reference/chat  (Bearer)
 *   anthropic  https://docs.anthropic.com/en/api/messages   (x-api-key)
 */

export const PROVIDERS = ["gemini", "openai", "anthropic"] as const;
export type Provider = (typeof PROVIDERS)[number];

export const PROVIDER_INFO: Record<
  Provider,
  {
    label: string;
    keyHint: string;
    keyPattern: RegExp;
    models: readonly { id: string; label: string }[];
  }
> = {
  gemini: {
    label: "Google Gemini",
    keyHint: "Starts with AIza. Free key at aistudio.google.com/apikey",
    keyPattern: /^AIza[\w-]{30,200}$/,
    models: [
      {
        id: "gemini-3.5-flash-lite",
        label: "Gemini 3.5 Flash-Lite (free tier, fast)",
      },
      {
        id: "gemini-3.8-flash",
        label: "Gemini 3.8 Flash (free tier, best wording)",
      },
      {
        id: "gemini-2.5-flash-lite",
        label: "Gemini 2.5 Flash-Lite (free tier)",
      },
    ],
  },
  openai: {
    label: "OpenAI (ChatGPT)",
    keyHint: "Starts with sk-. Create one at platform.openai.com/api-keys",
    keyPattern: /^sk-[\w-]{20,200}$/,
    models: [
      { id: "gpt-5-mini", label: "GPT-5 mini (low cost)" },
      { id: "gpt-5", label: "GPT-5 (higher quality)" },
    ],
  },
  anthropic: {
    label: "Anthropic (Claude)",
    keyHint: "Starts with sk-ant-. Create one at console.anthropic.com",
    keyPattern: /^sk-ant-[\w-]{20,200}$/,
    models: [
      { id: "claude-haiku-5-5", label: "Claude Haiku 5.5 (low cost, fast)" },
      { id: "claude-sonnet-5-5", label: "Claude Sonnet 5.5 (higher quality)" },
    ],
  },
};

export const MODEL_PATTERN = /^[\w.-]{1,60}$/;

export interface ProviderCredentials {
  provider: Provider;
  apiKey: string;
  model: string;
}

export class ProviderError extends Error {}

const RETRY_DELAYS_MS = [4_000, 12_000, 30_000];
const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

function instructionsFor(language: "pt" | "es", markdown: boolean): string {
  const name =
    language === "pt"
      ? "Brazilian Portuguese (pt-BR)"
      : "Spanish, neutral for Latin America and Spain";
  return [
    `You translate the website of John Okyere, a software engineer (AI, Web3, cloud), from English into ${name}.`,
    "Write natural, professional text a recruiter would read, in the same first-person voice and tone. Do not add, drop or explain anything.",
    "Keep unchanged: names of people, companies, universities, products, projects, programmes and events; code; URLs; email addresses; numbers; and technical terms normally left in English (API, smart contract, blockchain, backend, DevOps and similar).",
    "Keep **double asterisks** and line breaks exactly where they are, around the translated words.",
    markdown
      ? "The text is MDX: translate only the human-readable prose. Keep every Markdown symbol, heading marker, list marker, link target, image path, code block, inline code, HTML/JSX tag, component name and attribute exactly as written."
      : "",
    "The input is a JSON object. Return a JSON object with exactly the same keys, each value translated. Never translate the keys.",
  ]
    .filter(Boolean)
    .join("\n");
}

/** Each provider's request and reply shape, behind one function. */
async function send(
  creds: ProviderCredentials,
  system: string,
  keys: string[],
  input: Flat,
): Promise<{ text: string; finished: boolean; blocked: string | null }> {
  const userText = JSON.stringify(input);
  const schema = {
    type: "object",
    properties: Object.fromEntries(keys.map((k) => [k, { type: "string" }])),
    required: keys,
    additionalProperties: false,
  };
  if (creds.provider === "gemini") {
    const response = await request(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(creds.model)}:generateContent`,
      { "x-goog-api-key": creds.apiKey },
      {
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: userText }] }],
        generationConfig: {
          responseMimeType: "application/json",
          responseJsonSchema: schema,
        },
      },
    );
    const body = response as {
      candidates?: {
        content?: { parts?: { text?: string; thought?: boolean }[] };
        finishReason?: string;
      }[];
      promptFeedback?: { blockReason?: string };
    };
    const candidate = body.candidates?.[0];
    const text = (candidate?.content?.parts ?? [])
      .filter((p) => !p.thought && typeof p.text === "string")
      .map((p) => p.text)
      .join("");
    return {
      text,
      finished: !candidate?.finishReason || candidate.finishReason === "STOP",
      blocked: body.promptFeedback?.blockReason ?? null,
    };
  }
  if (creds.provider === "openai") {
    const response = await request(
      "https://api.openai.com/v1/chat/completions",
      { authorization: `Bearer ${creds.apiKey}` },
      {
        model: creds.model,
        messages: [
          { role: "system", content: system },
          { role: "user", content: userText },
        ],
        response_format: {
          type: "json_schema",
          json_schema: { name: "translation", strict: true, schema },
        },
      },
    );
    const body = response as {
      choices?: {
        message?: { content?: string | null; refusal?: string | null };
        finish_reason?: string;
      }[];
    };
    const choice = body.choices?.[0];
    return {
      text: choice?.message?.content ?? "",
      finished: choice?.finish_reason === "stop",
      blocked: choice?.message?.refusal ? "refused" : null,
    };
  }
  const response = await request(
    "https://api.anthropic.com/v1/messages",
    { "x-api-key": creds.apiKey, "anthropic-version": "2023-06-01" },
    {
      model: creds.model,
      max_tokens: 8192,
      system,
      messages: [
        {
          role: "user",
          content: `${userText}\n\nReply with only a JSON object with exactly these keys: ${keys.join(", ")}.`,
        },
      ],
    },
  );
  const body = response as {
    content?: { type: string; text?: string }[];
    stop_reason?: string;
  };
  return {
    text: (body.content ?? [])
      .filter((c) => c.type === "text")
      .map((c) => c.text ?? "")
      .join(""),
    finished:
      body.stop_reason === "end_turn" || body.stop_reason === "stop_sequence",
    blocked: null,
  };
}

async function request(
  url: string,
  headers: Record<string, string>,
  body: unknown,
): Promise<unknown> {
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(120_000),
    });
    const json: unknown = await response.json().catch(() => ({}));
    if (response.ok) return json;
    const retryable = response.status === 429 || response.status >= 500;
    if (!retryable || attempt >= RETRY_DELAYS_MS.length) {
      throw new ProviderError(
        `answered ${response.status}${response.status === 401 || response.status === 403 ? " (the key was refused)" : ""}`,
      );
    }
    await sleep(RETRY_DELAYS_MS[attempt] ?? 30_000);
  }
}

/** Pulls a JSON object out of a reply, even when it arrives wrapped in a code fence. */
function parseObject(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start)
    throw new ProviderError("the reply was not JSON");
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    throw new ProviderError("the reply was not JSON");
  }
}

/** Translates every value of `strings` with the chosen provider; resolves to the same keys. */
export async function translateWith(
  creds: ProviderCredentials,
  strings: Flat,
  language: "pt" | "es",
  { markdown = false }: { markdown?: boolean } = {},
): Promise<Flat> {
  const keys = Object.keys(strings);
  if (keys.length === 0) return {};
  const reply = await send(
    creds,
    instructionsFor(language, markdown),
    keys,
    strings,
  );
  if (reply.blocked)
    throw new ProviderError(`blocked the request (${reply.blocked})`);
  if (!reply.finished) throw new ProviderError("stopped early");
  const result = z
    .record(z.string(), z.string())
    .safeParse(parseObject(reply.text));
  if (!result.success)
    throw new ProviderError("the reply had an unexpected shape");
  const out: Flat = {};
  for (const key of keys)
    if (typeof result.data[key] === "string") out[key] = result.data[key];
  return out;
}

/** Checks a key and model with one word. Null when it works, else a message without the key. */
export async function checkProvider(
  creds: ProviderCredentials,
): Promise<string | null> {
  try {
    const out = await translateWith(creds, { greeting: "Hello" }, "pt");
    return out.greeting ? null : "the provider answered without a translation";
  } catch (error) {
    if (error instanceof ProviderError) return error.message;
    if (error instanceof Error && error.name === "TimeoutError")
      return "it did not answer in time";
    return "it could not be reached";
  }
}
