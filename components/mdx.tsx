import { toJsxRuntime } from "hast-util-to-jsx-runtime";
import type React from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import {
  ImageCarousel,
  type ImageCarouselProps,
} from "@/components/shells/image-carousel";
import { mdxToHast } from "@/lib/content/mdx-pipeline";
import { cn } from "@/lib/utils";
import { ImageShell, type ImageShellProps } from "./shells/image-shell";
import { VideoViewer, type VideoViewerProps } from "./shells/video-viewer";

const components = {
  // Props arrive as strings from the safe pipeline; arrays are JSON-encoded
  ImageCarousel: ({
    imageUrls,
  }: {
    imageUrls?: string | ImageCarouselProps["imageUrls"];
  }) => {
    return <ImageCarousel imageUrls={parseStringList(imageUrls)} />;
  },
  ImageShell: ({ imageUrl }: ImageShellProps) => {
    return <ImageShell imageUrl={imageUrl} />;
  },
  VideoViewer: ({ videoSrc }: VideoViewerProps) => {
    return <VideoViewer videoSrc={videoSrc} />;
  },
  // The page title is the only h1; body headings start at h2
  h1: ({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h2
      data-highlight="false"
      id={props.children?.toString().toLowerCase().replace(/\s+/g, "-")}
      className={cn(
        "mt-8 font-title font-semibold leading-tight text-xl text-foreground mb-2",
        className,
      )}
      {...props}
    />
  ),
  h2: ({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h2
      data-highlight="false"
      id={props.children?.toString().toLowerCase().replace(/\s+/g, "-")}
      className={cn(
        "mt-8 font-title font-semibold leading-tight text-[1.125rem] text-foreground mb-2",
        className,
      )}
      {...props}
    />
  ),
  h3: ({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h3
      data-highlight="false"
      id={props.children?.toString().toLowerCase().replace(/\s+/g, "-")}
      className={cn(
        "mt-6 scroll-m-20 font-title font-semibold leading-tight text-base text-foreground",
        className,
      )}
      {...props}
    />
  ),
  p: ({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p
      className={cn(
        "prose prose-neutral dark:prose-invert text-[16px] leading-7 text-foreground/85 [&:not(:first-child)]:mt-6",
        className,
      )}
      {...props}
    />
  ),
  ul: ({ className, ...props }: React.HTMLAttributes<HTMLUListElement>) => (
    <ul
      className={cn(
        "prose prose-neutral dark:prose-invert text-[16px] mt-2 ml-2 list-disc",
        className,
      )}
      {...props}
    />
  ),
  ol: ({ className, ...props }: React.HTMLAttributes<HTMLOListElement>) => (
    <ol className={cn("mt-2 ml-2 list-decimal", className)} {...props} />
  ),
  li: ({ className, ...props }: React.HTMLAttributes<HTMLLIElement>) => {
    return <li className={cn(" mt-2 ml-2 list-item", className)} {...props} />;
  },
  a: ({
    className,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a
      target="_blank"
      className={cn(
        "prose prose-neutral dark:prose-invert text-[16px]  border-b border-dashed border-neutral-700 no-underline pb-[1.4px] hover:border-solid",
        className,
      )}
      {...props}
    />
  ),
  blockquote: ({
    className,
    ...props
  }: React.HTMLAttributes<HTMLQuoteElement>) => (
    <blockquote
      className={cn(
        "mt-6 border-gray-4 border-l-2 pl-6 text-muted italic",
        className,
      )}
      {...props}
    />
  ),
};

function parseStringList(value: unknown): string[] {
  if (Array.isArray(value))
    return value.filter((v): v is string => typeof v === "string");
  if (typeof value !== "string") return [];
  try {
    return parseStringList(JSON.parse(value));
  } catch {
    return value
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);
  }
}

interface MDXProps {
  source: string;
}

/** Renders MDX stored in the database. Parsed only, never executed: see lib/content/mdx-pipeline.ts */
export function MDX({ source }: MDXProps): React.JSX.Element {
  const content = toJsxRuntime(mdxToHast(source), {
    Fragment,
    jsx,
    jsxs,
    components: components as never,
  });

  return <article>{content}</article>;
}
