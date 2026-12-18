import type React from "react";

/** Escapes "<" so content from the database can't close the script tag early. */
function serialize(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

/** Structured data for search engines (schema.org JSON-LD). */
export function JsonLd({ data }: { data: unknown }): React.JSX.Element {
  return (
    <script
      type="application/ld+json"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD must be inline; the JSON is escaped above
      dangerouslySetInnerHTML={{ __html: serialize(data) }}
    />
  );
}
