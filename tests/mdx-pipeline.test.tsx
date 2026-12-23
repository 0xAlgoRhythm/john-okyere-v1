import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MDX } from "@/components/mdx";
import { validateMdx } from "@/lib/content/mdx-pipeline";

function render(source: string): string {
  return renderToStaticMarkup(<MDX source={source} />);
}

describe("safe MDX rendering", () => {
  it("renders markdown, headings and GFM tables", () => {
    const html = render(
      "# Hello\n\nSome **bold** text.\n\n| a | b |\n|---|---|\n| 1 | 2 |\n",
    );
    // Body "#" headings render as h2: the page title is the only h1
    assert.match(html, /<h2[^>]*id="hello"/);
    assert.doesNotMatch(html, /<h1/);
    assert.match(html, /<strong>bold<\/strong>/);
    assert.match(html, /<table>/);
  });

  it("drops imports, exports and expressions instead of executing them", () => {
    const html = render(
      'import x from "evil"\nexport const y = 1\n\nA {globalThis.pwned = true} B\n',
    );
    assert.equal((globalThis as Record<string, unknown>).pwned, undefined);
    assert.doesNotMatch(html, /evil|pwned|export/);
    assert.match(html, /A\s+B/);
  });

  it("strips script tags, event handlers and javascript: URLs", () => {
    const html = render(
      '<script>alert(1)</script>\n\n<img src="javascript:alert(1)" onerror="alert(2)" />\n\n[bad](javascript:alert(3)) <a href="javascript:alert(4)">x</a>\n',
    );
    assert.doesNotMatch(html, /<script/i);
    assert.doesNotMatch(html, /onerror/i);
    assert.doesNotMatch(html, /href="javascript:/i);
    assert.doesNotMatch(html, /src="javascript:/i);
  });

  it("passes JSON literal props to registered components only", () => {
    const html = render(
      '<ImageCarousel imageUrls={["/one.png", "/two.png"]} />\n',
    );
    assert.doesNotThrow(() => html);
    assert.doesNotMatch(html, /imageUrls/);
  });

  it("reports syntax errors with a line number", () => {
    const error = validateMdx(
      'Fine line\n\n<ImageShell imageUrl="/a.png">\nnever closed\n',
    );
    assert.ok(error);
    assert.match(error, /\d+:\d+/);
    assert.equal(validateMdx("# ok\n"), null);
  });
});
