/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: "1.5rem",
        lg: "2.5rem",
      },
    },
    extend: {
      colors: {
        // 主色：深森林绿
        forest: {
          50: "#f3f5ef",
          100: "#e3e8d9",
          200: "#c7d1b4",
          300: "#a3b385",
          400: "#7d9259",
          500: "#5d7340",
          600: "#475a30",
          700: "#2d3a24",
          800: "#1f2918",
          900: "#141a0f",
        },
        // 背景：暖米色纸张
        paper: {
          50: "#fbf8f1",
          100: "#f7f2e6",
          200: "#f4ede0",
          300: "#ebe1cc",
          400: "#dcc9a3",
          500: "#c9ad78",
        },
        // 强调色：警戒橙
        ember: {
          50: "#fef5ed",
          100: "#fde6d3",
          200: "#fac8a3",
          300: "#f6a062",
          400: "#f07628",
          500: "#c2410c",
          600: "#9a3409",
          700: "#7a2a08",
          800: "#5e220a",
          900: "#4a1d0b",
        },
        // 辅助：工具黄
        tool: {
          400: "#c89b2a",
          500: "#a16207",
          600: "#7f4d05",
        },
        ink: "#1c1917",
        "ink-soft": "#57534e",
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', '"Noto Serif SC"', "serif"],
        sans: ["Sora", '"Noto Sans SC"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      boxShadow: {
        stamp: "0 1px 0 rgba(28,25,23,0.08), 0 0 0 1px rgba(45,58,36,0.06)",
        card: "0 2px 0 rgba(28,25,23,0.06), 0 0 0 1px rgba(28,25,23,0.08)",
        lift: "0 12px 28px -10px rgba(28,25,23,0.25), 0 0 0 1px rgba(28,25,23,0.08)",
      },
      backgroundImage: {
        "paper-grain":
          "radial-gradient(circle at 25% 15%, rgba(45,58,36,0.04) 0, transparent 40%), radial-gradient(circle at 80% 80%, rgba(194,65,12,0.04) 0, transparent 45%)",
      },
    },
  },
  plugins: [],
};
