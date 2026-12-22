import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        graphite: "#202126",
        slate: "#292a30",
        raised: "#32343b",
        line: "#40424a",
        bone: "#ebe7dd",
        fog: "#a6a8b0",
        dim: "#74767f",
        accent: "#f08a8f",
        accentSoft: "#ffb3b6",
        accentEdge: "#9c3f44",
        accentInk: "#2a0c0e",
        ok: "#9fd3ae",
        bad: "#f08a8f",
        warn: "#e5c07b"
      },
      borderRadius: {
        panel: "20px",
        control: "14px"
      },
      fontFamily: {
        sans: ["Plus Jakarta Sans Variable", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono Variable", "ui-monospace", "monospace"]
      }
    }
  },
  plugins: []
};

export default config;
