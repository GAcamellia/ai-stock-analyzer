import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        terminal: {
          background: "#050816",
          panel: "#0d1424",
          border: "#1f314f",
          text: "#e8edf6",
          muted: "#8ea1c0",
          accent: "#6ee7b7",
          warning: "#fbbf24",
          danger: "#f87171"
        }
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(110, 231, 183, 0.16), 0 20px 45px rgba(5, 8, 22, 0.35)"
      },
      backgroundImage: {
        grid: "linear-gradient(rgba(142, 161, 192, 0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(142, 161, 192, 0.08) 1px, transparent 1px)"
      }
    }
  },
  plugins: []
};

export default config;
