import type React from "react";

/**
 * A template (unlike a layout) is re-created on every navigation, so the
 * wrapper's fade-in plays each time the visitor opens a page. The animation is
 * pure CSS (`.page-enter` in globals.css) and is off for people who prefer
 * reduced motion.
 */
export default function Template({
  children,
}: Readonly<{ children: React.ReactNode }>): React.JSX.Element {
  return <div className="page-enter">{children}</div>;
}
