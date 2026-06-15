import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        soil: "#7A5C47",
        leaf: "#228B5B",
        mint: "#DDF7E8",
        sun: "#F5C542",
        ink: "#17231D"
      },
      boxShadow: {
        soft: "0 18px 50px rgba(21, 73, 46, 0.14)"
      }
    }
  },
  plugins: []
};

export default config;
