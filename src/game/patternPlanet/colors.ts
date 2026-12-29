import type { ColorKind } from "./types";

/**
 * Every color maps to a hex value AND a distinct fill texture, so two
 * elements that differ only by color are still distinguishable without
 * color vision (spec: "avoid relying exclusively on colour differences").
 * Pattern id is rendered via a shared <pattern> def in ShapeGlyph.
 */
export const COLOR_HEX: Record<ColorKind, string> = {
  red: "#dc2626",
  blue: "#2563eb",
  green: "#16a34a",
  yellow: "#eab308",
  orange: "#ea580c",
  black: "#1c1917",
  // A true near-white (#fafaf9) was nearly invisible against the white
  // answer cards — this pale stone grey still reads as "white" but has
  // real contrast on its own, not just via the outline.
  white: "#e7e5e4",
};

export type TexturePattern = "none" | "dots" | "lines-h" | "lines-d" | "rings";

export const COLOR_TEXTURE: Record<ColorKind, TexturePattern> = {
  red: "none",
  blue: "lines-h",
  green: "lines-d",
  yellow: "dots",
  orange: "rings",
  black: "none",
  white: "none",
};

export const ALL_COLORS: ColorKind[] = [
  "red",
  "blue",
  "green",
  "yellow",
  "orange",
  "black",
  "white",
];
