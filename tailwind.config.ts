import type { Config } from "tailwindcss";
import forms from "@tailwindcss/forms";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#111827",
        skyburn: "#f97316",
        lagoon: "#0f766e",
        paper: "#fffaf2",
        wine: "#7f1d1d"
      },
      boxShadow: {
        card: "0 24px 80px rgba(17, 24, 39, 0.12)"
      },
      backgroundImage: {
        mesh: "radial-gradient(circle at top left, rgba(249, 115, 22, 0.18), transparent 30%), radial-gradient(circle at bottom right, rgba(15, 118, 110, 0.18), transparent 30%)"
      }
    }
  },
  plugins: [
    forms
  ]
};

export default config;
