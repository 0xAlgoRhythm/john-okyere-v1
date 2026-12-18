"use client";

import { useTheme } from "next-themes";
import type React from "react";
import { useEffect, useState } from "react";
import { ThemeToggleIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";

/** Light/dark switch for the dashboard. Separate from the site's toggle, which needs the site's translations. */
export function AdminThemeToggle({
  className,
}: {
  className?: string;
}): React.JSX.Element {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const dark = mounted && resolvedTheme === "dark";
  const label = dark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={className}
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={label}
      title={label}
    >
      <ThemeToggleIcon />
    </Button>
  );
}
