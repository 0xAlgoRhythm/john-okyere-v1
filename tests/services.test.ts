import assert from "node:assert/strict";
import { test } from "node:test";
import { parseServices } from "@/lib/content/services";

test("parseServices splits title and description on the first bar", () => {
  assert.deepEqual(
    parseServices("AI | Agents | copilots\n\n  Web  \r\n| no title"),
    [
      { title: "AI", description: "Agents | copilots" },
      { title: "Web", description: "" },
    ],
  );
});

test("parseServices caps the list at eight", () => {
  assert.equal(
    parseServices(Array.from({ length: 12 }, (_, i) => `S${i}`).join("\n"))
      .length,
    8,
  );
});
