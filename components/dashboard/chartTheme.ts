"use client";

import { useTheme } from "../ThemeProvider";

export interface ChartColors {
  text: string;
  muted: string;
  grid: string;
  tooltipBg: string;
  tooltipBorder: string;
}

const LIGHT: ChartColors = {
  text: "#16213A",
  muted: "#6B7A99",
  grid: "#E6E9F0",
  tooltipBg: "#FFFFFF",
  tooltipBorder: "#E6E9F0",
};

const DARK: ChartColors = {
  text: "#E7EDF6",
  muted: "#8A99B3",
  grid: "#1E2A40",
  tooltipBg: "#162136",
  tooltipBorder: "#1E2A40",
};

/**
 * Recharts renders to SVG/canvas — text fill and tooltip backgrounds are
 * set via JS props, not Tailwind classes, so they don't follow `.dark`
 * automatically the way the surrounding card chrome does. This resolves
 * the right literal colors for the *current* theme so chart labels/grid/
 * tooltips stay legible in both light and dark mode instead of always
 * using the dark palette's near-white text.
 */
export function useChartColors(): ChartColors {
  const { theme } = useTheme();
  return theme === "light" ? LIGHT : DARK;
}
