import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Backed by CSS variables (see app/globals.css) so every component
        // using these Tailwind classes automatically follows the current
        // theme — light by default, dark when `.dark` is on <html>. Chart
        // internals (recharts fills/strokes) are NOT wired to these; they
        // stay as literal hex per the request to leave charts untouched.
        bg: "var(--bg)",
        panel: "var(--panel)",
        panelHi: "var(--panel-hi)",
        border: "var(--border)",
        text: "var(--text)",
        muted: "var(--muted)",
        muted2: "var(--muted2)",
        sidebar: "var(--sidebar)",
        brand: {
          blue: "#3B82F6",
          green: "#22C55E",
          purple: "#8B5CF6",
          indigo: "#6366F1",
          orange: "#F59E0B",
          teal: "#14B8A6",
          cyan: "#38BDF8",
          red: "#F04F5A",
        },
      },
      fontFamily: {
        display: ["var(--font-tajawal)", "sans-serif"],
        body: ["var(--font-ibm-plex-arabic)", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
      borderRadius: {
        xl2: "14px",
      },
    },
  },
  plugins: [],
};

export default config;
