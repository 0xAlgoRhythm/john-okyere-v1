import type { Root as HastRoot } from "hast";
import type { Root as MdastRoot, RootContent } from "mdast";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { isSafeUrl } from "@/lib/content/collections";

/**
 * Safe MDX → HTML AST pipeline. MDX from the database is *parsed*, never
 * executed: imports/exports and {expressions} are dropped, JSX is only kept for
 * the registered components and a small list of harmless HTML tags, and
 * attributes must be plain strings (or JSON literals for component props).
 */

const SAFE_HTML = new Set([
  "br",
  "sup",
  "sub",
  "kbd",
  "mark",
  "abbr",
  "details",
  "summary",
  "figure",
  "figcaption",
  "img",
  "a",
  "span",
  "div",
  "u",
  "s",
]);
/**
 * Allowed attributes, matched case-insensitively. Everything else (style,
 * className, on*, ...) is dropped, so stored content cannot restyle the page.
 */
const HTML_ATTRS: Record<string, readonly string[]> = {
  a: ["href", "title"],
  img: ["src", "alt", "width", "height", "title"],
  abbr: ["title"],
  details: ["open"],
};
const GLOBAL_HTML_ATTRS = ["title"];
const URL_ATTRS = new Set(["href", "src"]);

/** Component props: name → kind. URLs must be usable by next/image / <video>. */
const COMPONENT_PROPS: Record<
  string,
  Record<string, "imageUrl" | "imageUrls" | "url">
> = {
  ImageShell: { imageUrl: "imageUrl" },
  ImageCarousel: { imageUrls: "imageUrls" },
  VideoViewer: { videoSrc: "url" },
};

/** Hosts allowed in next.config.ts images.remotePatterns (plus site-relative paths). */
export function isAllowedImageUrl(value: string): boolean {
  if (!isSafeUrl(value)) return false;
  if (value.startsWith("/")) return true;
  const { protocol, hostname } = new URL(value);
  return (
    protocol === "https:" &&
    (hostname === "utfs.io" ||
      hostname.endsWith(".public.blob.vercel-storage.com"))
  );
}

function componentPropOk(
  kind: "imageUrl" | "imageUrls" | "url",
  value: string | boolean,
): boolean {
  if (typeof value !== "string") return false;
  if (kind === "url") return isSafeUrl(value);
  if (kind === "imageUrl") return isAllowedImageUrl(value);
  try {
    const list: unknown = JSON.parse(value);
    return (
      Array.isArray(list) &&
      list.every((v) => typeof v === "string" && isAllowedImageUrl(v))
    );
  } catch {
    return false;
  }
}

interface JsxAttribute {
  type: string;
  name?: string;
  value?: string | null | { type: string; value: string };
}

interface JsxNode {
  type: "mdxJsxFlowElement" | "mdxJsxTextElement";
  name: string | null;
  attributes: JsxAttribute[];
  children: RootContent[];
  data?: { hName?: string; hProperties?: Record<string, string | boolean> };
}

function attributeValue(
  attr: JsxAttribute,
  isComponent: boolean,
): string | boolean | undefined {
  if (attr.value === null || attr.value === undefined) return true;
  if (typeof attr.value === "string") return attr.value;
  // {expression}: only JSON literals are allowed, and only on our own components
  if (!isComponent) return undefined;
  try {
    return JSON.stringify(JSON.parse(attr.value.value));
  } catch {
    return undefined;
  }
}

function convertJsx(node: JsxNode): RootContent[] {
  const name = node.name ?? "";
  const componentProps = Object.hasOwn(COMPONENT_PROPS, name)
    ? COMPONENT_PROPS[name]
    : undefined;
  if (!componentProps && !SAFE_HTML.has(name)) return node.children; // unwrap unknown tags

  const allowedHtml = new Set([
    ...GLOBAL_HTML_ATTRS,
    ...(HTML_ATTRS[name] ?? []),
  ]);
  const props: Record<string, string | boolean> = {};
  for (const attr of node.attributes) {
    if (attr.type !== "mdxJsxAttribute" || !attr.name) continue; // drop {...spread}
    const value = attributeValue(attr, Boolean(componentProps));
    if (value === undefined) continue;

    if (componentProps) {
      // Exact (case-sensitive) prop names; values must pass the prop's URL rule
      const kind = Object.hasOwn(componentProps, attr.name)
        ? componentProps[attr.name]
        : undefined;
      if (kind && componentPropOk(kind, value)) props[attr.name] = value;
      continue;
    }

    const key = attr.name.toLowerCase();
    if (!allowedHtml.has(key)) continue;
    if (URL_ATTRS.has(key) && (typeof value !== "string" || !isSafeUrl(value)))
      continue;
    props[key] = value;
  }
  node.data = { hName: name, hProperties: props };
  return [node as unknown as RootContent];
}

type Parent = { children: RootContent[] };

function sanitize(parent: Parent): void {
  const next: RootContent[] = [];
  for (const child of parent.children) {
    const type = child.type as string;
    if (
      type === "mdxjsEsm" ||
      type === "mdxFlowExpression" ||
      type === "mdxTextExpression"
    )
      continue;
    // Markdown links/images with unsafe URLs: keep the link text, drop the image
    if (
      (type === "link" || type === "image" || type === "definition") &&
      !isSafeUrl((child as { url: string }).url)
    ) {
      if (type === "link") {
        const kids = (child as unknown as Parent).children;
        sanitize({ children: kids });
        next.push(...kids);
      }
      continue;
    }
    const converted =
      type === "mdxJsxFlowElement" || type === "mdxJsxTextElement"
        ? convertJsx(child as unknown as JsxNode)
        : [child];
    for (const c of converted) {
      if ("children" in c && Array.isArray(c.children)) sanitize(c as Parent);
      next.push(c);
    }
  }
  parent.children = next;
}

function remarkSafeMdx() {
  return (tree: MdastRoot): void => sanitize(tree as unknown as Parent);
}

const processor = unified()
  .use(remarkParse)
  .use(remarkMdx)
  .use(remarkGfm)
  .use(remarkSafeMdx)
  .use(remarkRehype, {
    // JSX nodes carry data.hName/hProperties; turn them into plain elements
    unknownHandler: (state, node) => {
      const n = node as unknown as JsxNode;
      if (!n.data?.hName) return undefined;
      return {
        type: "element",
        tagName: n.data.hName,
        properties: n.data.hProperties ?? {},
        children: state.all(node as never),
      };
    },
  });

export function mdxToHast(source: string): HastRoot {
  const mdast = processor.parse(source);
  return processor.runSync(mdast) as HastRoot;
}

/** Returns a readable error if the MDX cannot be parsed, otherwise null. */
export function validateMdx(source: string): string | null {
  try {
    mdxToHast(source);
    return null;
  } catch (error: unknown) {
    if (error instanceof Error) {
      const place = (error as Error & { line?: number; column?: number }).line;
      return place ? `Line ${place}: ${error.message}` : error.message;
    }
    return "Could not parse the MDX.";
  }
}
