import localFont from "next/font/local";

export const serif = localFont({
  src: [
    { path: "../fonts/instrument-serif-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/instrument-serif-latin-400-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-serif",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

export const sans = localFont({
  src: [
    { path: "../fonts/ibm-plex-sans-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/ibm-plex-sans-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-sans",
  display: "swap",
  fallback: ["system-ui", "Segoe UI", "Helvetica", "Arial", "sans-serif"],
});

export const arabicSans = localFont({
  src: [
    { path: "../fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/ibm-plex-sans-arabic-arabic-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-ar-sans",
  display: "swap",
  fallback: ["Tahoma", "sans-serif"],
});

export const arabicSerif = localFont({
  src: [{ path: "../fonts/noto-naskh-arabic-arabic-500-normal.woff2", weight: "500", style: "normal" }],
  variable: "--font-ar-serif",
  display: "swap",
  fallback: ["Times New Roman", "serif"],
});

export const fontVars = [serif.variable, sans.variable, arabicSans.variable, arabicSerif.variable].join(" ");
