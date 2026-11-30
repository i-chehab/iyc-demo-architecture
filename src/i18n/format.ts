/** Locale-aware number formatting (Arabic-Indic digits for "ar"). Kept apart from the copy
 * dictionaries so client components can use it without bundling all site text. */
export const formatNumber = (l: "en" | "ar", n: number, digits = 0) =>
  new Intl.NumberFormat(l === "ar" ? "ar-u-nu-arab" : "en", { maximumFractionDigits: digits }).format(n);
