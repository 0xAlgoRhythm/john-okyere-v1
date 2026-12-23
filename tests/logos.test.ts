import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { brandsWithOverrides, experienceMark } from "@/lib/brands";
import {
  findLogoOverride,
  logoOverrideSchema,
  logoSlotNames,
  resolveLogoOverrides,
} from "@/lib/logos";

const custom = {
  name: "Acme Corp",
  logo: "https://example.com/a.png",
  dark: true,
};

describe("logo overrides", () => {
  it("drops malformed entries instead of failing", () => {
    const list = resolveLogoOverrides([
      custom,
      { name: "", logo: "/x.png" },
      { name: "Bad", logo: "javascript:alert(1)" },
      "nope",
    ]);
    assert.deepEqual(list, [custom]);
    assert.deepEqual(resolveLogoOverrides(null), []);
  });

  it("rejects protocol-relative and non-https addresses", () => {
    for (const logo of ["//evil.com/a.png", "http://a.com/a.png", "data:x"]) {
      assert.equal(
        logoOverrideSchema.safeParse({ name: "A", logo }).success,
        false,
      );
    }
    assert.equal(
      logoOverrideSchema.safeParse({ name: "A", logo: "/logos/a.png" }).success,
      true,
    );
  });

  it("matches by name, case-insensitively", () => {
    assert.equal(findLogoOverride([custom], "acme corp"), custom);
    assert.equal(findLogoOverride([custom], "Acme Corp Ltd"), custom);
    assert.equal(findLogoOverride([custom], "Other"), undefined);
  });

  it("wins over the built-in logo", () => {
    assert.equal(experienceMark("Kayaba Labs")?.src, "/logos/kayaba-labs.png");
    const mark = experienceMark("Kayaba Labs", [
      { name: "Kayaba Labs", logo: "/logos/new.png", dark: false },
    ]);
    assert.equal(mark?.src, "/logos/new.png");
    assert.equal(mark?.wide, false);
  });

  it("replaces a brand in the home strip", () => {
    const brands = brandsWithOverrides([
      { name: "Dev3Pack", logo: "https://example.com/d.png", dark: false },
    ]);
    assert.equal(
      brands.find((b) => b.name === "Dev3Pack")?.src,
      "https://example.com/d.png",
    );
    assert.equal(brands.find((b) => b.name === "Kayaba Labs")?.src, undefined);
  });

  it("lists each name once", () => {
    assert.deepEqual(logoSlotNames(["A", "a "], ["B", ""], ["b"]), ["A", "B"]);
  });
});
