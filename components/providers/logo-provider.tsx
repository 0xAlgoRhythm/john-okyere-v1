"use client";

import { createContext, type ReactNode, useContext } from "react";
import type { LogoOverride } from "@/lib/logos";

const LogoContext = createContext<readonly LogoOverride[]>([]);

/** Gives the logo tiles the logos set in Admin → Logos. */
export function LogoProvider({
  overrides,
  children,
}: {
  overrides: readonly LogoOverride[];
  children: ReactNode;
}) {
  return (
    <LogoContext.Provider value={overrides}>{children}</LogoContext.Provider>
  );
}

export function useLogoOverrides(): readonly LogoOverride[] {
  return useContext(LogoContext);
}
