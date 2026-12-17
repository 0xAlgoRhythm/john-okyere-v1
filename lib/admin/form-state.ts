/** Result returned by admin server actions to useActionState. */
export interface FormState {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string>;
  /** After a save: the record's new version, so the form can save again */
  version?: string;
}

export const initialFormState: FormState = {};

/** Postgres unique-violation (23505), whether raw or wrapped by Drizzle. */
export function isUniqueViolation(error: unknown): boolean {
  let current: unknown = error;
  for (let depth = 0; current && depth < 4; depth++) {
    if (
      typeof current === "object" &&
      (current as { code?: unknown }).code === "23505"
    )
      return true;
    current = (current as { cause?: unknown }).cause;
  }
  return false;
}

export const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
