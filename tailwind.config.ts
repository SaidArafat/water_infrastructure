import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#0A1120",
        panel: "#121B2E",
        panelHi: "#162136",
        border: "#1E2A40",
        text: "#E7EDF6",
        muted: "#8A99B3",
        muted2: "#5A6C8A",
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
