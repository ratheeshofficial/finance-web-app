import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";

const config = defineConfig({
  globalCss: {
    "html, body": {
      margin: 0,
      padding: 0,
      fontSize: "md", // This is the default font size
      color: "gray.600", // This is the default font color
      fontWeight: "400",
    },
  },
  theme: {
    breakpoints: {
      sm: "320px",
      md: "768px",
      lg: "960px",
      xl: "1200px",
    },
    tokens: {
      sizes: {
        container: {
          "10xl": { value: "100rem" },
        },
      },
      colors: {
        black: { value: "#000000" },
        white: { value: "#ffffff" },
        gray: {
          50: { value: "#00000033" },
          100: { value: "#CCCCCC" },
          150: { value: "#F3F5F7" },
          200: { value: "#808080" },
          250: { value: "#FBFBFB" },
          300: { value: "#A9A9A9" },
          400: { value: "#A0AEC0" },
          500: { value: "#718096" },
          600: { value: "#666666" },
        },
        brand: {
          50: { value: "#A66BBE" },
          60: { value: "#9B5DE5" },
          100: { value: "#6246F2" },
          500: { value: "#1877F2" },
          600: { value: "#6F42C1" },
        },
        purple: {
          50: { value: "#CAA9E0" },
          100: { value: "#A66BBE" },
          200: { value: "#9B5DE5" },
          300: { value: "#6F42C1" },
          400: { value: "#4B007D" },
          500: { value: "#7862E9" },
          600: { value: "#9146FF" },
          700: { value: "#9747FF" },
          800: { value: "#C579E7" },
          900: { value: "#9A60EF" },
        },
        blue: {
          400: { value: "#3771C8" },
        },
        green: {
          400: { value: "#00B506" },
        },
        red: {
          400: { value: "#FF0000" },
        },
      },
      fonts: {
        heading: { value: `'Poppins', sans-serif` },
        body: { value: `'Poppins', sans-serif` },
      },
      fontWeights: {
        thin: { value: "100" },
        extralight: { value: "200" },
        light: { value: "300" },
        normal: { value: "400" },
        medium: { value: "500" },
        semibold: { value: "600" },
        bold: { value: "700" },
        extrabold: { value: "800" },
        black: { value: "900" },
      },
      fontSizes: {
        xs: { value: "0.75rem" }, // 12px
        sm: { value: "0.85rem" }, // 13.6px
        md: { value: "0.9rem" }, // 14.4px
        medium: { value: "0.9rem" }, // 14.4px
        lg: { value: "0.95rem" }, // 15.2px
        xl: { value: "1rem" }, // 16px
        "2xl": { value: "1.125rem" }, // 18px
        "3xl": { value: "1.25rem" }, // 20px
        "4xl": { value: "1.5rem" }, // 24px
        "5xl": { value: "1.75rem" }, // 28px
        "6xl": { value: "2rem" }, // 32px
        "7xl": { value: "2.5rem" }, // 40px
        "8xl": { value: "3rem" }, // 48px
        "9xl": { value: "3.5rem" }, // 56px
        "10xl": { value: "4rem" }, // 64px
      },
    },
  },
});

// Create system with proper structure
const financeAppTheme = createSystem(defaultConfig, config);

export default financeAppTheme;
