import { z } from "zod";

/**
 * Single source of truth for every editable content type: drives the admin
 * forms, server-side validation and the MDX import script.
 */

export type FieldType =
  | "slug"
  | "text"
  | "textarea"
  | "markdown"
  | "url"
  | "media"
  | "number"
  | "boolean"
  | "list";

export interface FieldDef {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  help?: string;
}

export type CollectionKey =
  | "writings"
  | "works"
  | "research"
  | "experiences"
  | "awards"
  | "highlights";

export interface CollectionDef {
  key: CollectionKey;
  label: string;
  singular: string;
  /** Folder under content/ used by the one-off MDX import */
  sourceDir?: string;
  /** Public URL of an entry, if it has its own page */
  publicPath?: (slug: string) => string;
  /** Field shown as the entry title in lists */
  titleField: string;
  /** Extra columns shown in the admin list */
  listFields: string[];
  fields: FieldDef[];
}

const slug: FieldDef = {
  name: "slug",
  label: "Slug",
  type: "slug",
  required: true,
  help: "Lowercase words joined by dashes. Used in the URL.",
};
const draft: FieldDef = {
  name: "draft",
  label: "Draft (hidden from the site)",
  type: "boolean",
};
const sort: FieldDef = {
  name: "sort",
  label: "Sort order",
  type: "number",
  help: "Lower numbers show first.",
};

export const collections: Record<CollectionKey, CollectionDef> = {
  writings: {
    key: "writings",
    label: "Writing",
    singular: "post",
    sourceDir: "writing",
    publicPath: (s) => `/writing/${s}`,
    titleField: "title",
    listFields: ["date", "draft"],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      slug,
      { name: "summary", label: "Summary", type: "textarea", required: true },
      {
        name: "date",
        label: "Date",
        type: "text",
        required: true,
        help: "YYYY-MM-DD",
      },
      { name: "tags", label: "Tags", type: "list", help: "One per line." },
      { name: "image", label: "Cover image", type: "media" },
      draft,
      { name: "body", label: "Body (MDX)", type: "markdown" },
    ],
  },
  works: {
    key: "works",
    label: "Work",
    singular: "project",
    sourceDir: "work",
    publicPath: (s) => `/work/${s}`,
    titleField: "title",
    listFields: ["status", "sort", "featured", "draft"],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      slug,
      {
        name: "description",
        label: "Description",
        type: "textarea",
        required: true,
      },
      { name: "href", label: "Live URL", type: "url", required: true },
      {
        name: "status",
        label: "Status",
        type: "text",
        required: true,
        help: "e.g. Live, Live Beta",
      },
      sort,
      {
        name: "featured",
        label: "Featured (shown on home page and /work)",
        type: "boolean",
      },
      draft,
      { name: "image", label: "Preview image", type: "media" },
      { name: "icon", label: "Icon", type: "media" },
      { name: "source", label: "Source code URL", type: "url" },
      { name: "date", label: "Year", type: "text" },
      { name: "timeline", label: "Timeline", type: "text" },
      { name: "role", label: "Role", type: "text" },
      { name: "stack", label: "Stack", type: "list", help: "One per line." },
      { name: "team", label: "Team", type: "list", help: "One per line." },
      { name: "award", label: "Award", type: "text" },
      { name: "overview", label: "Overview", type: "textarea" },
      { name: "problem", label: "Problem", type: "textarea" },
      { name: "whatIBuilt", label: "What I built", type: "textarea" },
      { name: "challenges", label: "Challenges", type: "textarea" },
      { name: "outcome", label: "Outcome", type: "textarea" },
      { name: "body", label: "Body (MDX)", type: "markdown" },
    ],
  },
  research: {
    key: "research",
    label: "Research",
    singular: "paper",
    sourceDir: "research",
    publicPath: (s) => `/research/${s}`,
    titleField: "title",
    listFields: ["date", "draft"],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      slug,
      { name: "summary", label: "Summary", type: "textarea", required: true },
      {
        name: "date",
        label: "Date",
        type: "text",
        required: true,
        help: "YYYY-MM-DD",
      },
      { name: "tags", label: "Tags", type: "list", help: "One per line." },
      { name: "image", label: "Cover image", type: "media" },
      { name: "url", label: "Paper URL", type: "url" },
      { name: "pdf", label: "PDF", type: "media" },
      { name: "scholarUrl", label: "Google Scholar URL", type: "url" },
      draft,
      { name: "body", label: "Body (MDX)", type: "markdown" },
    ],
  },
  experiences: {
    key: "experiences",
    label: "Experience",
    singular: "role",
    sourceDir: "experience",
    titleField: "role",
    listFields: ["company", "year", "draft"],
    fields: [
      { name: "role", label: "Role", type: "text", required: true },
      slug,
      { name: "company", label: "Company", type: "text", required: true },
      { name: "companyHref", label: "Company URL", type: "url" },
      { name: "location", label: "Location", type: "text", required: true },
      {
        name: "year",
        label: "Dates",
        type: "text",
        required: true,
        help: "MM/YYYY - MM/YYYY or MM/YYYY - Present",
      },
      { name: "isPresent", label: "Current role", type: "boolean" },
      {
        name: "bullets",
        label: "Bullet points",
        type: "list",
        help: "One per line.",
      },
      draft,
    ],
  },
  awards: {
    key: "awards",
    label: "Awards",
    singular: "award",
    sourceDir: "awards",
    titleField: "title",
    listFields: ["year", "sort", "draft"],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      slug,
      { name: "year", label: "Year", type: "text", required: true },
      { name: "description", label: "Description", type: "text" },
      { name: "href", label: "Link", type: "url" },
      sort,
      draft,
    ],
  },
  highlights: {
    key: "highlights",
    label: "Highlights",
    singular: "highlight",
    titleField: "title",
    listFields: ["sort", "draft"],
    fields: [
      { name: "title", label: "Caption", type: "text", required: true },
      slug,
      { name: "image", label: "Photo", type: "media", required: true },
      sort,
      draft,
    ],
  },
};

export const collectionKeys = Object.keys(collections) as CollectionKey[];

export function isCollectionKey(value: string): value is CollectionKey {
  return Object.hasOwn(collections, value);
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Absolute http(s) URL, mailto:, or a site-relative path. Blocks javascript: and data: URLs. */
export function isSafeUrl(value: string): boolean {
  // Backslashes and control characters: browsers read "/\\host" as "//host"
  // biome-ignore lint/suspicious/noControlCharactersInRegex: rejecting control characters is the point
  if (/[\\\u0000-\u001f\u007f]/.test(value)) return false;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" ||
      url.protocol === "http:" ||
      url.protocol === "mailto:"
    );
  } catch {
    return false;
  }
}

const LIMITS: Record<FieldType, number> = {
  slug: 120,
  text: 300,
  textarea: 5_000,
  markdown: 200_000,
  url: 2_000,
  media: 2_000,
  number: 0,
  boolean: 0,
  list: 0,
};

function optionalString(schema: z.ZodType<string>): z.ZodType<string | null> {
  return z.preprocess(
    (v) => (typeof v === "string" && v.trim() !== "" ? v.trim() : null),
    schema.nullable(),
  );
}

function fieldSchema(field: FieldDef): z.ZodType<unknown> {
  const max = LIMITS[field.type];
  switch (field.type) {
    case "slug":
      return z
        .string()
        .trim()
        .regex(SLUG_PATTERN, "Use lowercase letters, numbers and dashes.")
        .max(max);
    case "number":
      return z.coerce.number().int().min(-100_000).max(100_000).default(0);
    case "boolean":
      return z.boolean().default(false);
    case "list":
      return z.array(z.string().trim().min(1).max(1_000)).max(100).default([]);
    case "markdown":
      return z.string().max(max).default("");
    case "url":
    case "media": {
      const s = z
        .string()
        .max(max)
        .refine(
          isSafeUrl,
          "Must start with https:// (or be a path starting with /)",
        );
      return field.required ? z.string().trim().pipe(s) : optionalString(s);
    }
    default: {
      const s = z.string().max(max);
      return field.required
        ? z.string().trim().min(1, `${field.label} is required`).pipe(s)
        : optionalString(s);
    }
  }
}

export function entrySchema(
  def: CollectionDef,
): z.ZodObject<Record<string, z.ZodType<unknown>>> {
  return z.object(
    Object.fromEntries(def.fields.map((f) => [f.name, fieldSchema(f)])),
  );
}

/** Turns submitted form data into the raw shape entrySchema expects. */
export function formDataToRaw(
  def: CollectionDef,
  form: FormData,
): Record<string, unknown> {
  const raw: Record<string, unknown> = {};
  for (const field of def.fields) {
    const value = form.get(field.name);
    const text = typeof value === "string" ? value : "";
    if (field.type === "boolean") raw[field.name] = value === "on";
    else if (field.type === "list")
      raw[field.name] = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
    else if (field.type === "number") raw[field.name] = text === "" ? 0 : text;
    else raw[field.name] = text;
  }
  return raw;
}
