import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  hashPassword,
  validateNewPassword,
  verifyPassword,
} from "@/lib/auth/password";
import {
  collections,
  entrySchema,
  formDataToRaw,
  isSafeUrl,
} from "@/lib/content/collections";

describe("isSafeUrl", () => {
  it("allows http(s), mailto and site paths", () => {
    for (const ok of [
      "https://a.com/x",
      "http://a.com",
      "mailto:hi@a.com",
      "/images/a.png",
    ]) {
      assert.equal(isSafeUrl(ok), true, ok);
    }
  });
  it("rejects script URLs, protocol-relative and bare domains", () => {
    for (const bad of [
      "javascript:alert(1)",
      "JAVASCRIPT:alert(1)",
      "data:text/html,x",
      "//evil.com",
      "evil.com",
      "",
    ]) {
      assert.equal(isSafeUrl(bad), false, bad);
    }
  });
});

describe("collection form parsing", () => {
  const def = collections.works;

  function form(values: Record<string, string>): FormData {
    const f = new FormData();
    for (const [k, v] of Object.entries(values)) f.set(k, v);
    return f;
  }

  it("parses a valid project", () => {
    const raw = formDataToRaw(
      def,
      form({
        title: " CredAxis ",
        slug: "credaxis",
        description: "desc",
        href: "https://credaxis.app",
        status: "Live",
        sort: "2",
        featured: "on",
        stack: "Next.js\n\n TypeScript \n",
        source: "",
      }),
    );
    const result = entrySchema(def).safeParse(raw);
    assert.ok(result.success, JSON.stringify(result.error?.issues));
    assert.equal(result.data.title, "CredAxis");
    assert.equal(result.data.sort, 2);
    assert.equal(result.data.featured, true);
    assert.equal(result.data.draft, false);
    assert.deepEqual(result.data.stack, ["Next.js", "TypeScript"]);
    assert.equal(result.data.source, null);
  });

  it("rejects bad slugs, missing required fields and unsafe URLs", () => {
    const raw = formDataToRaw(
      def,
      form({ title: "", slug: "Bad Slug", href: "javascript:alert(1)" }),
    );
    const result = entrySchema(def).safeParse(raw);
    assert.equal(result.success, false);
    const paths = new Set(result.error?.issues.map((i) => i.path[0]));
    for (const field of ["title", "slug", "href", "description", "status"])
      assert.ok(paths.has(field), field);
  });
});

describe("password hashing", () => {
  it("verifies the right password and rejects the wrong one", async () => {
    const hash = await hashPassword("correct horse battery staple");
    assert.match(hash, /^scrypt\$/);
    assert.equal(
      await verifyPassword("correct horse battery staple", hash),
      true,
    );
    assert.equal(await verifyPassword("wrong password!!", hash), false);
    assert.equal(await verifyPassword("anything", "not-a-hash"), false);
  });
  it("enforces a minimum length", () => {
    assert.ok(validateNewPassword("short"));
    assert.equal(validateNewPassword("long enough password"), null);
  });
});
