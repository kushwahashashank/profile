import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-syne)", "var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
      colors: {
        paper: "var(--paper-bg)",
        ink: "var(--ink-primary)",
        inkMuted: "var(--ink-muted)",
        inkSubtle: "var(--ink-subtle)",
        accent: "var(--ink-accent)",
        accentAlt: "var(--ink-accent-alt)",
      },
    },
  },
  plugins: [],
};

export default config;
