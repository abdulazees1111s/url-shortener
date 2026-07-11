/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0B0D11",
          900: "#12151B",
          800: "#171B23",
          700: "#20242E",
          600: "#2A2F3B",
          500: "#3A4051",
          400: "#5A6072",
          300: "#8B93A7",
          200: "#C3C8D4",
          100: "#E7E9EE",
        },
        signal: {
          DEFAULT: "#FFB020",
          soft: "#FFD68A",
          dim: "#8A6420",
        },
        live: "#34D399",
        dead: "#F87171",
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
    },
  },
  plugins: [],
}

