"use client";

import {
  saveTranslationSettings,
  testTranslation,
} from "@/app/admin/actions";
import { FormMessage } from "@/components/admin/form-message";
import {
  errorClass,
  helpClass,
  inputClass,
  labelClass,
} from "@/components/admin/styles";
import { SubmitButton } from "@/components/admin/submit-button";
import { useFormAction } from "@/components/admin/use-form-action";

interface TranslationSettingsFormProps {
  /** Last four characters of the key in use, or null */
  maskedKey: string | null;
  keySource: "env" | "admin" | null;
  model: string;
  /** Model forced by the GEMINI_MODEL environment variable */
  modelFromEnv: boolean;
  auto: boolean;
  models: readonly { id: string; label: string }[];
}

/** Settings → Translation: Gemini API key (write-only), model, automatic translation. */
export function TranslationSettingsForm({
  maskedKey,
  keySource,
  model,
  modelFromEnv,
  auto,
  models,
}: TranslationSettingsFormProps) {
  const save = useFormAction(saveTranslationSettings);
  const test = useFormAction(testTranslation);
  const keyError = save.state.fieldErrors?.apiKey;
  const knownModel = models.some((m) => m.id === model);

  return (
    <div className="space-y-5">
      <form onSubmit={save.onSubmit} className="space-y-5">
        <FormMessage state={{ ...save.state, error: keyError ? undefined : save.state.error }} />

        <div className="space-y-2">
          <label htmlFor="apiKey" className={labelClass}>
            Gemini API key
          </label>
          <p className={helpClass}>
            {keySource === "env"
              ? `In use: ${maskedKey}, from the GEMINI_API_KEY environment variable in Vercel (it wins over a key saved here).`
              : keySource === "admin"
                ? `Saved: ${maskedKey}. Leave the box empty to keep it, or paste a new one to replace it.`
                : "No key yet. Get a free one at aistudio.google.com/apikey and paste it here."}
          </p>
          <input
            id="apiKey"
            name="apiKey"
            type="password"
            autoComplete="off"
            spellCheck={false}
            placeholder={maskedKey ? "Paste a new key to replace it" : "AIza…"}
            aria-invalid={keyError ? true : undefined}
            aria-describedby={keyError ? "apiKey-error" : undefined}
            className={inputClass}
          />
          {keyError && (
            <p id="apiKey-error" className={errorClass}>
              {keyError}
            </p>
          )}
          {keySource === "admin" && (
            <label className="flex items-center gap-3 text-sm text-foreground">
              <input type="checkbox" name="removeKey" className="size-4 accent-current" />
              Remove the saved key (translation stops until you add one)
            </label>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="model" className={labelClass}>
            Model
          </label>
          <select
            id="model"
            name="model"
            defaultValue={knownModel ? model : models[0]?.id}
            className={inputClass}
          >
            {models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
          {modelFromEnv && (
            <p className={helpClass}>
              The GEMINI_MODEL environment variable is set to {model}, so it is used instead.
            </p>
          )}
        </div>

        <label className="flex items-start gap-3 text-sm text-foreground">
          <input
            type="checkbox"
            name="auto"
            defaultChecked={auto}
            className="mt-0.5 size-4 accent-current"
          />
          <span>
            Translate automatically when I save
            <span className={`block ${helpClass}`}>
              Off: nothing is sent to Gemini until you click Translate now on the Translations page.
            </span>
          </span>
        </label>

        <SubmitButton pending={save.pending} pendingLabel="Checking key and saving…">
          Save translation settings
        </SubmitButton>
      </form>

      {keySource && (
        <form onSubmit={test.onSubmit} className="space-y-3 border-t border-border pt-5">
          <FormMessage state={test.state} />
          <SubmitButton pending={test.pending} pendingLabel="Testing…" variant="outline">
            Test connection
          </SubmitButton>
        </form>
      )}
    </div>
  );
}
