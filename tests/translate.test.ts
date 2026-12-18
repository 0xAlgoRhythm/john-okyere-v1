import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { defaultAboutPage } from "@/lib/content/about-page";
import {
  alignAbout,
  applyAboutTranslation,
  applyEntryTranslation,
  fingerprint,
  flattenAbout,
  flattenEntry,
  handEditedAbout,
  isComplete,
  isUpToDate,
  matchEmphasis,
  mergeTranslation,
  parseStoredTranslation,
  planTranslation,
} from "@/lib/translate/core";

describe("flattenEntry / applyEntryTranslation", () => {
  const experience = {
    id: "1",
    role: "Engineer",
    company: "Acme",
    location: "Accra",
    year: "2024",
    bullets: ["Built APIs", "", "Led a team"],
  };

  it("flattens only words to translate, including list items", () => {
    assert.deepEqual(flattenEntry("experiences", experience), {
      role: "Engineer",
      location: "Accra",
      year: "2024",
      "bullets.0": "Built APIs",
      "bullets.2": "Led a team",
    });
  });

  it("puts translations back without touching other fields", () => {
    const out = applyEntryTranslation("experiences", experience, {
      role: "Engenheiro",
      "bullets.0": "Criei APIs",
    });
    assert.equal(out.role, "Engenheiro");
    assert.equal(out.company, "Acme");
    assert.deepEqual(out.bullets, ["Criei APIs", "", "Led a team"]);
    assert.equal(
      experience.role,
      "Engineer",
      "the original row is not changed",
    );
  });

  it("keeps project names (work titles) in English", () => {
    assert.equal(
      "title" in
        flattenEntry("works", {
          title: "Credaxis",
          description: "A lending app",
        }),
      false,
    );
  });
});

describe("planTranslation", () => {
  const source = { title: "Hello", summary: "World" };

  it("translates everything the first time", () => {
    const plan = planTranslation(source, parseStoredTranslation(null));
    assert.deepEqual(plan.todo, source);
    assert.deepEqual(plan.keep, {});
  });

  it("keeps unchanged fields, including corrections made by hand", () => {
    const stored = {
      fields: { title: "Olá (corrigido)", summary: "Mundo" },
      sources: {
        title: fingerprint("Hello"),
        summary: fingerprint("Old world"),
      },
    };
    const plan = planTranslation(source, stored);
    assert.deepEqual(plan.keep, { title: "Olá (corrigido)" });
    assert.deepEqual(plan.todo, { summary: "World" });
  });

  it("merges, records fingerprints and drops empty answers", () => {
    const plan = planTranslation(source, parseStoredTranslation(null));
    const stored = mergeTranslation(source, plan, {
      title: "Olá",
      summary: "  ",
    });
    assert.deepEqual(stored.fields, { title: "Olá" });
    assert.equal(stored.sources.title, fingerprint("Hello"));
    assert.equal(isComplete(source, stored), false);
    assert.equal(isUpToDate(source, stored), false);
  });

  it("is up to date once every field matches the English", () => {
    const plan = planTranslation(source, parseStoredTranslation(null));
    const stored = mergeTranslation(source, plan, {
      title: "Olá",
      summary: "Mundo",
    });
    assert.equal(isComplete(source, stored), true);
    assert.equal(isUpToDate(source, stored), true);
    assert.equal(isUpToDate({ ...source, summary: "Changed" }, stored), false);
  });

  it("ignores malformed stored values", () => {
    assert.deepEqual(parseStoredTranslation({ fields: 3 }), {
      fields: {},
      sources: {},
    });
  });
});

describe("About page", () => {
  it("round-trips: translating every field with itself changes nothing", () => {
    const flat = flattenAbout(defaultAboutPage);
    assert.ok(Object.keys(flat).length > 10);
    assert.deepEqual(
      applyAboutTranslation(defaultAboutPage, flat),
      defaultAboutPage,
    );
  });

  it("keeps photos and school names from English", () => {
    const out = applyAboutTranslation(defaultAboutPage, {
      "story.0.title": "Título",
    });
    assert.equal(out.story[0].title, "Título");
    assert.equal(out.story[0].image, defaultAboutPage.story[0].image);
    assert.equal(out.education[0].school, defaultAboutPage.education[0].school);
  });
});

describe("matchEmphasis", () => {
  it("removes bold markers the English did not have", () => {
    assert.equal(
      matchEmphasis("I build AI systems", "Construyo sistemas de **AI**"),
      "Construyo sistemas de AI",
    );
  });
  it("keeps bold markers when the English has them", () => {
    assert.equal(
      matchEmphasis("I build **AI** systems", "Construyo sistemas de **IA**"),
      "Construyo sistemas de **IA**",
    );
  });
});

describe("alignAbout / handEditedAbout", () => {
  const english = defaultAboutPage;
  const src = flattenAbout(english);

  it("keeps translated wording only where it still matches the English", () => {
    const translated = {
      ...english,
      headline: "Título traduzido",
      story: english.story.map((c) => ({ ...c, title: `PT ${c.title}` })),
    };
    const sources = {
      headline: fingerprint(src.headline ?? ""),
      "story.0.title": "stale-fingerprint",
    };
    const out = alignAbout(english, translated, sources);
    assert.equal(out.headline, "Título traduzido");
    assert.equal(
      out.story[0]?.title,
      english.story[0]?.title,
      "stale field falls back to English",
    );
  });

  it("always follows the English structure and photos", () => {
    const translated = {
      ...english,
      story: [{ ...english.story[0]!, image: "/other.jpg" }],
    };
    const out = alignAbout(english, translated, {});
    assert.equal(out.story.length, english.story.length);
    assert.equal(out.story[0]?.image, english.story[0]?.image);
  });

  it("records hand edits with fingerprints and skips fields left in English", () => {
    const edited = { ...english, headline: "Meu título", intro: english.intro };
    const { about, sources } = handEditedAbout(english, edited);
    assert.equal(about.headline, "Meu título");
    assert.equal(sources.headline, fingerprint(english.headline));
    assert.equal("intro" in sources, false);
  });
});
