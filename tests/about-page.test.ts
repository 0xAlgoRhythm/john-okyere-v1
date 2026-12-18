import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  aboutPageSchema,
  defaultAboutPage,
  MAX_CHAPTER_TEXT,
  MAX_STORY_CHAPTERS,
} from "@/lib/content/about-page";

const chapter = (i: number, text = "A few sentences about this chapter.") => ({
  period: String(2020 + i),
  title: `Chapter ${i}`,
  text,
  image: "",
  caption: "",
});

describe("About page limits", () => {
  it("accepts a long story (more than the old limit of 12 chapters)", () => {
    const story = Array.from({ length: 16 }, (_, i) => chapter(i));
    assert.equal(
      aboutPageSchema.safeParse({ ...defaultAboutPage, story }).success,
      true,
    );
  });

  it("accepts chapters longer than the old 1,200-character limit", () => {
    const story = [chapter(0, "x".repeat(1_800))];
    assert.equal(
      aboutPageSchema.safeParse({ ...defaultAboutPage, story }).success,
      true,
    );
  });

  it("still rejects too many chapters or too much text, with a clear message", () => {
    const tooMany = Array.from({ length: MAX_STORY_CHAPTERS + 1 }, (_, i) =>
      chapter(i),
    );
    assert.equal(
      aboutPageSchema.safeParse({ ...defaultAboutPage, story: tooMany })
        .success,
      false,
    );
    const tooLong = aboutPageSchema.safeParse({
      ...defaultAboutPage,
      story: [chapter(0, "x".repeat(MAX_CHAPTER_TEXT + 1))],
    });
    assert.equal(tooLong.success, false);
    assert.match(
      tooLong.error?.issues[0]?.message ?? "",
      /under 2000 characters/,
    );
  });
});
