/**
 * Validated chart palette (dataviz skill default instance, light surface).
 * Q1.1 = categorical slot 1 (blue), Q1.2 = categorical slot 2 (orange).
 * Passes CVD + normal-vision separation and contrast checks — see
 * `node scripts/validate_palette.js "#2a78d6,#eb6834" --mode light`.
 */
export const CHART = {
  surface: "#fcfcfb",
  textPrimary: "#0b0b0b",
  textSecondary: "#52514e",
  textMuted: "#898781",
  gridline: "#e1e0d9",
  baseline: "#c3c2b7",

  q1: "#2a78d6", // Q1.1 — categorical slot 1
  q1Track: "#cde2fb", // sequential step 100, same hue
  q2: "#eb6834", // Q1.2 — categorical slot 2
  q2Track: "#fbdccc",
} as const;
