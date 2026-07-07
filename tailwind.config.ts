import type { Config } from "tailwindcss"

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // AGPC Companion App / AGP 2026 dark premium theme
        ax: {
          bg: "#0a0714",
          panel: "#150e24",
          border: "#2a2140",
          purple: "#5b1fa0",
          magenta: "#d6127f",
          pink: "#ee2a8c",
        },
      },
    },
  },
  plugins: [],
}

export default config
