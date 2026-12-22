import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { defaultAboutPage } from "@/lib/content/about-page";
import { defaultSiteText } from "@/lib/content/site-text";
import { GALLERY_EVENTS } from "@/lib/gallery/events";
import {
  ALT_TEXT,
  EVENT_TEXT,
  localizedEvents,
} from "@/lib/gallery/events.i18n";
import { en } from "@/lib/i18n/dictionaries/en";
import { es } from "@/lib/i18n/dictionaries/es";
import { pt } from "@/lib/i18n/dictionaries/pt";
import {
  fillAboutFromMemory,
  fromMemory,
  isNeutral,
  memoryForEntry,
  memorySize,
  normalizeEnglish,
} from "@/lib/translate/memory";
import { TRAVEL_PLACES } from "@/lib/travel/places";
import { localizedPlaces, PLACE_TEXT } from "@/lib/travel/places.i18n";

const LANGS = ["pt", "es"] as const;

/** Names and terms that are the same in every language */
const SAME_EVERYWHERE =
  /^(?:[\d\s\-–—·|/.,:;()&+%$€£#@'"“”’×]|[A-Z][\w.+-]*)+$/;

function leaves(value: unknown, prefix = ""): [string, string][] {
  if (typeof value === "string") return [[prefix, value]];
  if (value && typeof value === "object")
    return Object.entries(value).flatMap(([k, v]) =>
      leaves(v, prefix ? `${prefix}.${k}` : k),
    );
  return [];
}

describe("interface text (dictionaries)", () => {
  const english = new Map(leaves(en));
  for (const [name, dict] of [
    ["pt", pt],
    ["es", es],
  ] as const) {
    it(`${name} has every key that English has, and no extras`, () => {
      const own = new Map(leaves(dict));
      assert.deepEqual(
        [...english.keys()].filter((k) => !own.has(k)),
        [],
      );
      assert.deepEqual(
        [...own.keys()].filter((k) => !english.has(k)),
        [],
      );
    });

    it(`${name} has no sentence left in English`, () => {
      const own = new Map(leaves(dict));
      const same = [...english]
        .filter(
          ([key, text]) =>
            own.get(key) === text && text.split(/\s+/).length >= 3,
        )
        .filter(([, text]) => !SAME_EVERYWHERE.test(text))
        .map(([key, text]) => `${key}: ${text}`);
      assert.deepEqual(same, [], `untranslated in ${name}`);
    });
  }
});

describe("built-in site text (hero)", () => {
  it("is written for both languages, field by field", () => {
    for (const lang of LANGS) {
      for (const [field, value] of Object.entries(defaultSiteText[lang])) {
        if (field === "availability" || field === "portraitCaption") continue;
        assert.ok(String(value).trim(), `${lang}.${field} is empty`);
      }
    }
  });

  it("describes the same person as the English hero (current wording, not an old headline)", () => {
    // The English headline is "I build secure AI and blockchain systems, and teach others to build them."
    assert.match(defaultSiteText.pt.headline, /seguros de IA e blockchain/);
    assert.match(defaultSiteText.pt.headline, /ensino/);
    assert.match(defaultSiteText.es.headline, /seguros de IA y blockchain/);
    assert.match(defaultSiteText.es.headline, /enseño/);
  });
});

describe("Moments events", () => {
  for (const lang of LANGS) {
    it(`${lang}: every event has its wording, and every caption is translated`, () => {
      for (const event of GALLERY_EVENTS) {
        const t = EVENT_TEXT[lang][event.slug];
        assert.ok(t, `${lang}: no wording for event "${event.slug}"`);
        assert.ok(
          t.title.trim() && t.summary.trim(),
          `${lang}: empty title or summary in "${event.slug}"`,
        );
        if (event.when)
          assert.ok(t.when, `${lang}: "${event.slug}" is missing "when"`);
        if (event.where)
          assert.ok(t.where, `${lang}: "${event.slug}" is missing "where"`);
      }
      const missing = new Set<string>();
      for (const event of GALLERY_EVENTS)
        for (const photo of event.photos)
          if (!ALT_TEXT[lang][photo.alt]) missing.add(photo.alt);
      assert.deepEqual(
        [...missing],
        [],
        `${lang}: captions without a translation`,
      );
    });

    it(`${lang}: localizedEvents keeps photos, order and sizes`, () => {
      const out = localizedEvents(lang);
      assert.equal(out.length, GALLERY_EVENTS.length);
      out.forEach((event, i) => {
        const src = GALLERY_EVENTS[i];
        assert.equal(event.slug, src?.slug);
        assert.deepEqual(
          event.photos.map((p) => [p.file, p.width, p.height]),
          src?.photos.map((p) => [p.file, p.width, p.height]),
        );
        assert.ok(event.photos.every((p) => p.alt.trim()));
      });
    });
  }

  it("English is returned as written", () => {
    assert.equal(localizedEvents("en"), GALLERY_EVENTS);
  });
});

describe("globe places", () => {
  for (const lang of LANGS) {
    it(`${lang}: every place has a name, country, date and the same number of lines`, () => {
      for (const place of TRAVEL_PLACES) {
        const t = PLACE_TEXT[lang][place.id];
        assert.ok(t, `${lang}: no wording for place "${place.id}"`);
        assert.ok(t.name.trim() && t.country.trim() && t.when.trim());
        assert.equal(
          t.what.length,
          place.what.length,
          `${lang}: "${place.id}" has a different number of lines`,
        );
        assert.ok(t.what.every((line) => line.trim()));
      }
      const out = localizedPlaces(lang);
      assert.deepEqual(
        out.map((p) => [p.id, p.lat, p.lon, p.photos, p.moment]),
        TRAVEL_PLACES.map((p) => [p.id, p.lat, p.lon, p.photos, p.moment]),
      );
    });
  }
});

describe("built-in translation memory", () => {
  const english: Record<string, string> = JSON.parse(
    readFileSync(
      path.resolve(__dirname, "../lib/translate/memory/english.json"),
      "utf8",
    ),
  );

  it("covers every English text in the snapshot, in both languages", () => {
    const gaps: string[] = [];
    for (const [id, text] of Object.entries(english)) {
      if (isNeutral(text)) continue;
      for (const lang of LANGS)
        if (!fromMemory(text, lang)) gaps.push(`${lang} ${id}`);
    }
    assert.deepEqual(gaps, []);
    assert.ok(memorySize() > 150);
  });

  it("does not leave a translation identical to the English", () => {
    for (const lang of LANGS) {
      const same = Object.entries(english)
        .filter(([, text]) => !isNeutral(text) && text.split(/\s+/).length >= 6)
        .filter(([, text]) => fromMemory(text, lang) === normalizeEnglish(text))
        .map(([id]) => id);
      assert.deepEqual(same, [], `${lang} translations equal to the English`);
    }
  });

  it("ignores spacing and emphasis marks when matching", () => {
    const text = english["exp.kayabalabs.bullets.0"] as string;
    assert.equal(
      fromMemory(`  ${text.replace(/ /g, "   ")} `, "pt"),
      fromMemory(text, "pt"),
    );
    assert.equal(fromMemory(`**${text}**`, "es"), fromMemory(text, "es"));
  });

  it("stops applying when the English is edited (never shows a stale translation)", () => {
    const text = english["exp.kayabalabs.bullets.0"] as string;
    assert.ok(fromMemory(text, "pt"));
    assert.equal(fromMemory(`${text} Now with more.`, "pt"), undefined);
  });

  it("translates a whole entry only when every text field is covered", () => {
    const row = {
      role: english["exp.kayabalabs.role"],
      location: english["exp.credaxis.location"],
      year: "09/2025 - 10/2025",
      bullets: [
        english["exp.kayabalabs.bullets.0"],
        english["exp.kayabalabs.bullets.1"],
      ],
    };
    const done = memoryForEntry("experiences", row, "pt");
    assert.equal(done.complete, true);
    assert.equal(
      done.fields.year,
      "09/2025 - 10/2025",
      "dates stay as they are",
    );
    assert.match(done.fields.role ?? "", /Líder técnico/);

    const edited = {
      ...row,
      bullets: [...row.bullets, "A brand new bullet nobody translated yet."],
    };
    assert.equal(memoryForEntry("experiences", edited, "pt").complete, false);
  });

  it("keeps a long untranslated article body in English instead of blocking the entry", () => {
    const row = {
      title: english["writing.hello-world.title"],
      summary: english["writing.hello-world.summary"],
      body: `# A long post\n\n${"Some words. ".repeat(40)}`,
    };
    const out = memoryForEntry("writings", row, "es");
    assert.equal(out.complete, true);
    assert.equal(out.bodyMissing, true);
    assert.equal(out.fields.body, undefined);
  });

  it("fills only the About fields that are still English", () => {
    const base = {
      ...defaultAboutPage,
      headline: english["about.headline"] as string,
      story: [
        {
          ...defaultAboutPage.story[0],
          title: english["about.s1.title"] as string,
          caption: "Already Portuguese caption",
        },
      ] as typeof defaultAboutPage.story,
    };
    const translated = {
      ...base,
      story: [
        { ...(base.story[0] as object), caption: "Legenda já traduzida" },
      ],
    } as typeof base;
    const out = fillAboutFromMemory(base, translated, "pt");
    assert.match(out.headline, /Eu construo sistemas seguros/);
    assert.equal(out.story[0]?.title, "O lado humano da segurança");
    assert.equal(
      out.story[0]?.caption,
      "Legenda já traduzida",
      "an existing translation is kept",
    );
  });
});
