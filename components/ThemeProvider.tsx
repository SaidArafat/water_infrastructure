"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type Theme = "light" | "dark";
interface ThemeCtx {
  theme: Theme;
  toggle: () => void;
}

const ThemeContext = createContext<ThemeCtx>({ theme: "light", toggle: () => {} });

const STORAGE_KEY = "water-dashboard-theme";
const ESRI_CSS_LINK_ID = "esri-theme-css";
const ESRI_VERSION = "4.30";

/**
 * Keeps three things in sync with the app theme:
 *  1. `dark` class on <html> — drives our own Tailwind CSS-variable tokens.
 *  2. `calcite-mode-dark` / `calcite-mode-light` on <html> — Esri's newer
 *     widgets (Fullscreen, Expand, LayerList) are built on the Calcite
 *     Design System, which reads this mode class independently of our own
 *     dark class to theme itself.
 *  3. The ArcGIS base CSS `<link>` (id="esri-theme-css" in layout.tsx) —
 *     swapped between Esri's own light/dark theme stylesheet. Without this
 *     the map's basemap/label chrome and widget chrome stay locked to
 *     whichever theme was linked at build time, regardless of what the
 *     rest of the app is doing.
 */
function applyEsriTheme(theme: Theme) {
  const html = document.documentElement;
  html.classList.toggle("calcite-mode-dark", theme === "dark");
  html.classList.toggle("calcite-mode-light", theme === "light");

  const link = document.getElementById(ESRI_CSS_LINK_ID) as HTMLLinkElement | null;
  if (link) {
    link.href = `https://js.arcgis.com/${ESRI_VERSION}/esri/themes/${theme}/main.css`;
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");

  // Runs once on mount, client-side only — avoids a server/client mismatch
  // (localStorage doesn't exist during SSR) while still picking up a
  // previously saved preference before first paint feels laggy.
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as Theme | null;
    const initial = stored === "dark" ? "dark" : "light";
    setTheme(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
    applyEsriTheme(initial);
  }, []);

  const toggle = () => {
    setTheme((prev) => {
      const next: Theme = prev === "light" ? "dark" : "light";
      localStorage.setItem(STORAGE_KEY, next);
      document.documentElement.classList.toggle("dark", next === "dark");
      applyEsriTheme(next);
      return next;
    });
  };

  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
