import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MDX } from "@/components/mdx";
import {
  blobStoreHost,
  isOwnMediaUrl,
  safeBaseName,
} from "@/lib/admin/media-rules";
import { isCollectionKey, isSafeUrl } from "@/lib/content/collections";
import { isAllowedImageUrl } from "@/lib/content/mdx-pipeline";
import {
  defaultSiteSettings,
  siteSettingsSchema,
} from "@/lib/content/site-settings";

const render = (source: string): string =>
  renderToStaticMarkup(<MDX source={source} />);

describe("security review regressions", () => {
  it("drops attributes regardless of case (HREF, STYLE, className)", () => {
    const html = render(
      '<a HREF="javascript:alert(1)">x</a>\n\n<div STYLE="position:fixed;inset:0" className="fixed inset-0" title="ok">y</div>\n',
    );
    assert.doesNotMatch(html, /javascript:/i);
    assert.doesNotMatch(html, /style=|position:fixed/i);
    assert.doesNotMatch(html, /class="fixed/);
    assert.match(html, /title="ok"/);
  });

  it("only passes component image URLs on hosts next/image allows", () => {
    assert.equal(isAllowedImageUrl("/images/a.png"), true);
    assert.equal(isAllowedImageUrl("https://utfs.io/f/abc"), true);
    assert.equal(
      isAllowedImageUrl("https://abc.public.blob.vercel-storage.com/x.png"),
      true,
    );
    assert.equal(isAllowedImageUrl("https://evil.example/x.png"), false);
    assert.doesNotThrow(() =>
      render('<ImageShell imageUrl="https://evil.example/x.png" />\n'),
    );
    assert.doesNotThrow(() =>
      render(
        '<ImageCarousel imageUrls={["/ok.png", "https://evil.example/x.png"]} />\n',
      ),
    );
  });

  it("rejects backslash and control-character URLs", () => {
    assert.equal(isSafeUrl("/\\evil.com"), false);
    assert.equal(isSafeUrl("/ok\npath"), false);
    assert.equal(isSafeUrl("/images/ok.png"), true);
  });

  it("does not treat prototype keys as collections", () => {
    for (const key of [
      "constructor",
      "toString",
      "__proto__",
      "hasOwnProperty",
    ]) {
      assert.equal(isCollectionKey(key), false, key);
    }
    assert.equal(isCollectionKey("works"), true);
  });

  it("requires an http(s) site URL in settings", () => {
    const bad = siteSettingsSchema.safeParse({
      ...defaultSiteSettings,
      url: "javascript:alert(1)",
    });
    assert.equal(bad.success, false);
    assert.equal(
      siteSettingsSchema.safeParse(defaultSiteSettings).success,
      true,
    );
  });

  it("pins media deletion to this project's Blob store", () => {
    const host = blobStoreHost("vercel_blob_rw_AbC123_secretpart");
    assert.equal(host, "abc123.public.blob.vercel-storage.com");
    assert.equal(
      isOwnMediaUrl(
        "https://abc123.public.blob.vercel-storage.com/a.png",
        host,
      ),
      true,
    );
    assert.equal(
      isOwnMediaUrl("https://other.public.blob.vercel-storage.com/a.png", host),
      false,
    );
    assert.equal(isOwnMediaUrl("/uploads/../secret", host), false);
    assert.equal(blobStoreHost(undefined), null);
  });

  it("never keeps the uploaded file's extension", () => {
    assert.equal(safeBaseName("x.html"), "x");
    assert.equal(safeBaseName("My Photo.final.PNG"), "my-photo-final");
  });
});
