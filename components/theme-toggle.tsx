"use client";

import { useTheme } from "next-themes";
import { useI18n } from "@/components/i18n/provider";
import { ThemeToggleIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const { t } = useI18n();

  const toggleTheme = () => {
    const currentTheme = theme === "system" ? resolvedTheme : theme;
    setTheme(currentTheme === "dark" ? "light" : "dark");
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      aria-label={t.nav.toggleTheme}
      title={t.nav.toggleTheme}
    >
      <ThemeToggleIcon />
    </Button>
  );
}

