import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        horizon: {
          ink: "#050816",
          panel: "#0a1024",
          line: "#1a3b68",
          blue: "#38bdf8",
          cyan: "#67e8f9",
          violet: "#8b5cf6",
          green: "#34d399",
          amber: "#f59e0b"
        }
      },
      boxShadow: {
        glow: "0 0 42px rgba(56, 189, 248, 0.22)"
      }
    }
  },
  plugins: []
};

export default config;
