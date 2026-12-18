"use client";

import { saveTranslationSettings, testTranslation } from "@/app/admin/actions";
import { FormMessage } from "@/components/admin/form-message";
import {
  errorClass,
  helpClass,
  inputClass,
  labelClass,
} from "@/components/admin/styles";
import { SubmitButton } from "@/components/admin/submit-button";
import { useFormAction } from "@/components/admin/use-form-action";
import type { Provider } from "@/lib/translate/providers";

interface ProviderView {
  label: string;
  keyHint: string;
  models: readonly { id: string; label: string }[];
  masked: string | null;
  source: "env" | "admin" | null;
  model: string;
}

interface TranslationSettingsFormProps {
  provider: Provider;
  auto: boolean;
  providers: Record<Provider, ProviderView>;
  order: readonly Provider[];
}

/** Settings → Translation: choose the AI provider, paste its key, pick its model. */
export function TranslationSettingsForm({
  provider,
  auto,
  providers,
  order,
}: TranslationSettingsFormProps) {
  const save = useFormAction(saveTranslationSettings);
  const test = useFormAction(testTranslation);
  const errors = save.state.fieldErrors ?? {};

  return (
    <div className="space-y-6">
      <form onSubmit={save.onSubmit} className="space-y-6">
        <FormMessage state={{ ...save.state, error: save.state.error }} />

        <fieldset className="space-y-2">
          <legend className={labelClass}>
            Which AI translates your content
          </legend>
          <p className={helpClass}>
            Pick one. Each one needs its own key. You can save keys for all of
            them and switch any time.
          </p>
          <div className="grid gap-2 sm:grid-cols-3">
            {order.map((p) => (
              <label
                key={p}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-border px-3.5 py-2.5 text-sm text-foreground has-[:checked]:border-foreground/50"
              >
                <input
                  type="radio"
                  name="provider"
                  value={p}
                  defaultChecked={p === provider}
                  className="accent-current"
                />
                {providers[p].label}
              </label>
            ))}
          </div>
        </fieldset>

        {order.map((p) => {
          const view = providers[p];
          const keyError = errors[`key.${p}`];
          return (
            <section
              key={p}
              className="space-y-3 rounded-xl border border-border/60 p-4"
            >
              <h3 className="text-sm font-medium text-foreground">
                {view.label}
              </h3>
              <div className="space-y-2">
                <label htmlFor={`key-${p}`} className={labelClass}>
                  API key
                </label>
                <p className={helpClass}>
                  {view.source === "env"
                    ? `In use: ${view.masked}, from an environment variable in Vercel (it wins over a key saved here).`
                    : view.source === "admin"
                      ? `Saved: ${view.masked}. Leave empty to keep it, or paste a new one to replace it.`
                      : `No key yet. ${view.keyHint}.`}
                </p>
                <input
                  id={`key-${p}`}
                  name={`key.${p}`}
                  type="password"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder={
                    view.masked
                      ? "Paste a new key to replace it"
                      : "Paste your key"
                  }
                  aria-invalid={keyError ? true : undefined}
                  aria-describedby={keyError ? `key-${p}-error` : undefined}
                  className={inputClass}
                />
                {keyError && (
                  <p id={`key-${p}-error`} className={errorClass}>
                    {keyError}
                  </p>
                )}
                {view.source === "admin" && (
                  <label className="flex items-center gap-3 text-sm text-foreground">
                    <input
                      type="checkbox"
                      name={`remove.${p}`}
                      className="size-4 accent-current"
                    />
                    Remove the saved key
                  </label>
                )}
              </div>
              <div className="space-y-2">
                <label htmlFor={`model-${p}`} className={labelClass}>
                  Model
                </label>
                <select
                  id={`model-${p}`}
                  name={`model.${p}`}
                  defaultValue={view.model}
                  className={inputClass}
                >
                  {view.models.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
            </section>
          );
        })}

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
              Off: nothing is sent to an AI provider until you click Translate
              now on the Translations page.
            </span>
          </span>
        </label>

        <SubmitButton
          pending={save.pending}
          pendingLabel="Checking key and saving…"
        >
          Save translation settings
        </SubmitButton>
      </form>

      {providers[provider].source && (
        <form
          onSubmit={test.onSubmit}
          className="space-y-3 border-t border-border pt-5"
        >
          <FormMessage state={test.state} />
          <SubmitButton
            pending={test.pending}
            pendingLabel="Testing…"
            variant="outline"
          >
            Test connection
          </SubmitButton>
        </form>
      )}
    </div>
  );
}
