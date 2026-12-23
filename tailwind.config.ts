import type { Config } from "tailwindcss";

// Bảng màu Calm Blue (DESIGN.md). Thay hẳn bảng màu mặc định của Tailwind:
// chỉ dùng được các màu dưới đây, không có màu Tailwind gốc.
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    colors: {
      transparent: "transparent",
      current: "currentColor",
      white: "#FFFFFF",
      black: "#000000",
      blue: { 50: "#EEF4FA", 100: "#DCE9F5", 200: "#C3D7EA", 300: "#9DBBD8", 400: "#7A9FC2", 500: "#527FA8", 600: "#315F91", 700: "#2A5480", 800: "#22446A", 900: "#1B3654" },
      slate: { 50: "#F5F8FC", 100: "#EDF2F7", 200: "#E1E8F0", 300: "#CBD5E0", 400: "#94A3B4", 500: "#6B7A8B", 600: "#5B6B7C", 700: "#435466", 800: "#33455A", 900: "#263747" },
      green: { 50: "#EEF7F1", 100: "#DCEFE3", 200: "#BFE0CB", 500: "#3A9A69", 600: "#2F855A", 700: "#276E4B" },
      red: { 50: "#FCF0F0", 100: "#F8DEDE", 200: "#F0C4C4", 300: "#E5A3A3", 500: "#D04545", 600: "#C53030", 700: "#A82828" },
      amber: { 50: "#FDF7EC", 100: "#FAEFD9", 200: "#F3DDB2", 500: "#E3A63B", 600: "#C98D27", 700: "#946619" },
      orange: { 50: "#FDF3EC", 100: "#FBE9DE", 200: "#F3CDB5", 500: "#D9773E", 600: "#C2662F", 700: "#A35424" },
    },
    extend: {
      fontFamily: { sans: ["var(--font-be-vietnam)", "system-ui", "sans-serif"] },
      maxWidth: { prose: "760px" },
      boxShadow: {
        primary: "0 2px 8px rgba(49,95,145,.25)",
        cta: "0 8px 20px rgba(49,95,145,.40), inset 0 1px 0 rgba(255,255,255,.18)",
        danger: "0 6px 16px rgba(197,48,48,.30)",
        booking: "0 8px 24px rgba(15,23,42,.08)",
        search: "0 12px 32px rgba(15,23,42,.25)",
        modal: "0 24px 48px rgba(38,55,71,.25)",
      },
    },
  },
  plugins: [],
};

export default config;
