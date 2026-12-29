import type { BitValue, ObjectAttributes, SortRule } from "./types";

/** Spec section 6 colour palette. */
export const COLOUR_HEX: Record<BitValue, string> = {
  0: "#DC2626", // red
  1: "#2563EB", // blue
};

export const COLOUR_LABEL: Record<BitValue, string> = { 0: "red", 1: "blue" };
export const SHAPE_LABEL: Record<BitValue, string> = { 0: "circle", 1: "square" };
export const SIZE_LABEL: Record<BitValue, string> = { 0: "small", 1: "large" };

/** Small object is 55% of large object's diameter/width (spec section 6). */
export const SIZE_SCALE: Record<BitValue, number> = { 0: 0.55, 1: 1.0 };

export const SORT_RULES: SortRule[] = ["colour", "shape", "size"];

export function describeObject(o: ObjectAttributes): string {
  return `${SIZE_LABEL[o.size]} ${COLOUR_LABEL[o.colour]} ${SHAPE_LABEL[o.shape]}`;
}

/** 1-8, matching the spec section 6 configuration table (colour major,
 * shape, then size minor) — used only for test/debug labelling. */
export function objectConfigId(o: ObjectAttributes): number {
  return o.colour * 4 + o.shape * 2 + o.size + 1;
}

export function flip(bit: BitValue): BitValue {
  return (1 - bit) as BitValue;
}

/** Generates the complementary reference object (spec section 8) — differs
 * from `a` on every attribute, guaranteeing exactly one match per rule. */
export function complementOf(a: ObjectAttributes): ObjectAttributes {
  return { colour: flip(a.colour), shape: flip(a.shape), size: flip(a.size) };
}

export function objectsEqual(a: ObjectAttributes, b: ObjectAttributes): boolean {
  return a.colour === b.colour && a.shape === b.shape && a.size === b.size;
}

export const ALL_OBJECT_CONFIGS: ObjectAttributes[] = Array.from({ length: 8 }, (_, i) => ({
  colour: ((i >> 2) & 1) as BitValue,
  shape: ((i >> 1) & 1) as BitValue,
  size: (i & 1) as BitValue,
}));

/** Spec section 9 — the correct answer is determined entirely by the active
 * sorting rule, never by overall visual similarity. */
export function getCorrectAnswer(
  target: ObjectAttributes,
  options: readonly [ObjectAttributes, ObjectAttributes],
  activeRule: SortRule,
): 0 | 1 {
  const matches = options
    .map((option, index) => ({ index, matches: option[activeRule] === target[activeRule] }))
    .filter((option) => option.matches);

  if (matches.length !== 1) {
    throw new Error("Invalid question");
  }

  return matches[0].index as 0 | 1;
}
