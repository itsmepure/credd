import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Midnight Ledger palette
        background: "#0B1020",
        "background-secondary": "#12182B",
        "background-tertiary": "#182033",
        surface: {
          1: "#111728",
          2: "#151D31",
          3: "#1B2440",
        },
        border: {
          subtle: "#24304A",
          DEFAULT: "#2F3C5A",
        },
        text: {
          primary: "#F3F7FF",
          secondary: "#B6C2D9",
          muted: "#7F8CA8",
        },
        accent: {
          primary: "#3B82F6",
          "primary-hover": "#60A5FA",
          cyan: "#06B6D4",
        },
        status: {
          success: "#4ADE80",
          warning: "#FBBF24",
          danger: "#FB7185",
          info: "#38BDF8",
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        card: "16px",
        input: "12px",
        button: "10px",
      },
      boxShadow: {
        soft: "0 2px 8px rgba(0, 0, 0, 0.2)",
        "soft-lg": "0 4px 16px rgba(0, 0, 0, 0.25)",
        "soft-xl": "0 8px 24px rgba(0, 0, 0, 0.3)",
      },
      spacing: {
        "sidebar": "16rem",
        "topbar": "3.5rem",
      },
    },
  },
  plugins: [],
};

export default config;
