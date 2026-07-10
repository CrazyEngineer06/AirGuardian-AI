import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        navy: "#0D1B2A",
        panel: "#111827",
        cyan: "#06B6D4",
        blue: "#2563EB",
        green: "#22C55E",
        yellow: "#EAB308",
        orange: "#F97316",
        red: "#EF4444",
        purple: "#8B5CF6"
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(6,182,212,0.18), 0 18px 50px rgba(0,0,0,0.28)"
      }
    }
  },
  plugins: [require("tailwindcss-animate")]
};

export default config;
