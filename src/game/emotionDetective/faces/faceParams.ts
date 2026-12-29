import type { CharacterAppearance } from "../types";

/** 6 distinct characters (spec section 6, narrowed from 8 — level 9's
 * requirement of 6 simultaneously-distinct characters is the pool's hard
 * floor) — every one can express every emotion; appearance never correlates
 * with any specific emotion. Portraits are AI-generated image assets (see
 * faceAssets.ts), keyed by these ids. */
export const CHARACTER_APPEARANCES: CharacterAppearance[] = [
  { id: "char-1", skinTone: "#F3C19B", hairStyle: "short", hairColor: "#2B2320", faceShape: "round" },
  { id: "char-2", skinTone: "#E3A779", hairStyle: "long", hairColor: "#6B4226", faceShape: "oval" },
  { id: "char-3", skinTone: "#8D5A3C", hairStyle: "curly", hairColor: "#1A1511", faceShape: "square" },
  { id: "char-4", skinTone: "#F6D0AE", hairStyle: "ponytail", hairColor: "#A8472A", faceShape: "heart" },
  { id: "char-5", skinTone: "#6E4530", hairStyle: "afro", hairColor: "#141110", faceShape: "round" },
  { id: "char-6", skinTone: "#F8DCC0", hairStyle: "bun", hairColor: "#D9A95B", faceShape: "oval" },
];

export const CHARACTER_BY_ID: Record<string, CharacterAppearance> = CHARACTER_APPEARANCES.reduce(
  (acc, c) => {
    acc[c.id] = c;
    return acc;
  },
  {} as Record<string, CharacterAppearance>,
);
