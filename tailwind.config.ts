import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        nexans: {
          red: "#E2001A",
          redDark: "#B00014",
          ink: "#0B1020",
          slate: "#101828",
          muted: "#667085",
          line: "#EAECF0",
          bg: "#F6F7FB",
          card: "#FFFFFF"
        }
      },
      boxShadow: {
        soft: "0 10px 30px rgba(16, 24, 40, 0.08)",
        crisp: "0 2px 10px rgba(16, 24, 40, 0.08)"
      },
      borderRadius: {
        xl2: "1.25rem"
      }
    }
  },
  plugins: []
} satisfies Config;
