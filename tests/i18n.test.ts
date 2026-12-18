import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { resolveSiteText, siteTextSchema } from "@/lib/content/site-text";
import {
  fill,
  localeFromPath,
  localizePath,
  negotiateLocale,
  stripLocale,
} from "@/lib/i18n/config";
import { en } from "@/lib/i18n/dictionaries/en";
import { es } from "@/lib/i18n/dictionaries/es";
import { pt } from "@/lib/i18n/dictionaries/pt";
import { indexNowUrls } from "@/lib/seo/indexnow";

describe("negotiateLocale", () => {
  it("picks Portuguese for Brazilian browsers", () => {
    assert.equal(negotiateLocale("pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7"), "pt");
  });
  it("picks Spanish for Spanish browsers", () => {
    assert.equal(negotiateLocale("es-MX,es;q=0.9"), "es");
  });
  it("honours q-values over order", () => {
    assert.equal(negotiateLocale("en;q=0.3,pt;q=0.9"), "pt");
  });
  it("returns null (stay on English) for unsupported or missing languages", () => {
    assert.equal(negotiateLocale("fr-FR,de;q=0.8"), null);
    assert.equal(negotiateLocale(""), null);
    assert.equal(negotiateLocale(null), null);
  });
});

describe("paths", () => {
  it("keeps English unprefixed and prefixes other languages", () => {
    assert.equal(localizePath("en", "/work"), "/work");
    assert.equal(localizePath("pt", "/work"), "/pt/work");
    assert.equal(localizePath("es", "/"), "/es");
  });
  it("leaves admin, API, external and anchor links alone", () => {
    assert.equal(localizePath("pt", "/admin"), "/admin");
    assert.equal(localizePath("pt", "/api/x"), "/api/x");
    assert.equal(
      localizePath("pt", "https://example.com"),
      "https://example.com",
    );
    assert.equal(localizePath("pt", "mailto:a@b.co"), "mailto:a@b.co");
  });
  it("strips and reads the language prefix", () => {
    assert.equal(stripLocale("/pt/work/x"), "/work/x");
    assert.equal(stripLocale("/es"), "/");
    assert.equal(stripLocale("/work"), "/work");
    assert.equal(stripLocale("/press"), "/press");
    assert.equal(localeFromPath("/es/about"), "es");
    assert.equal(localeFromPath("/press"), "en");
  });
});

describe("dictionaries", () => {
  function keys(value: unknown, prefix = ""): string[] {
    if (typeof value !== "object" || value === null) return [prefix];
    return Object.entries(value).flatMap(([k, v]) =>
      keys(v, prefix ? `${prefix}.${k}` : k),
    );
  }
  it("have the same keys in every language", () => {
    assert.deepEqual(keys(pt).sort(), keys(en).sort());
    assert.deepEqual(keys(es).sort(), keys(en).sort());
  });
  it("fill placeholders", () => {
    assert.equal(
      fill("Hi {name}, {n} min", { name: "Ana", n: 3 }),
      "Hi Ana, 3 min",
    );
  });
});

describe("resolveSiteText", () => {
  it("uses built-in translations when nothing is stored", () => {
    assert.ok(resolveSiteText("pt", undefined).headline.length > 0);
  });
  it("keeps stored values and falls back per empty field", () => {
    const text = resolveSiteText("es", { headline: "Hola", bio: "" });
    assert.equal(text.headline, "Hola");
    assert.ok(text.bio.length > 0);
  });
  it("ignores malformed stored values", () => {
    assert.doesNotThrow(() => resolveSiteText("pt", { headline: 42 }));
    assert.doesNotThrow(() => resolveSiteText("pt", "garbage"));
  });
  it("rejects over-long input in the save schema", () => {
    assert.equal(
      siteTextSchema.safeParse({
        ...resolveSiteText("pt", null),
        headline: "x".repeat(500),
      }).success,
      false,
    );
  });
});

describe("indexNowUrls", () => {
  it("lists every language version of shared pages", () => {
    assert.deepEqual(indexNowUrls("https://site.test/", ["/", "/work"]), [
      "https://site.test",
      "https://site.test/pt",
      "https://site.test/es",
      "https://site.test/work",
      "https://site.test/pt/work",
      "https://site.test/es/work",
    ]);
  });
  it("lists English-only pages once", () => {
    assert.deepEqual(indexNowUrls("https://site.test", ["/writing/a"], false), [
      "https://site.test/writing/a",
    ]);
  });
});
