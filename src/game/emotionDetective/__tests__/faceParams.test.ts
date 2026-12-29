import { describe, expect, it } from "vitest";
import { CHARACTER_APPEARANCES } from "../faces/faceParams";
import { faceImagePath } from "../faces/faceAssets";
import type { EmotionKind, Intensity } from "../types";

describe("character appearances", () => {
  it("has exactly 6 distinct characters with no two sharing every appearance trait", () => {
    expect(CHARACTER_APPEARANCES).toHaveLength(6);
    const ids = new Set(CHARACTER_APPEARANCES.map((c) => c.id));
    expect(ids.size).toBe(6);
    for (let i = 0; i < CHARACTER_APPEARANCES.length; i++) {
      for (let j = i + 1; j < CHARACTER_APPEARANCES.length; j++) {
        const a = CHARACTER_APPEARANCES[i];
        const b = CHARACTER_APPEARANCES[j];
        const identical =
          a.skinTone === b.skinTone &&
          a.hairStyle === b.hairStyle &&
          a.hairColor === b.hairColor &&
          a.faceShape === b.faceShape;
        expect(identical).toBe(false);
      }
    }
  });
});

describe("faceImagePath", () => {
  it("resolves neutral to a single asset regardless of intensity", () => {
    const intensities: Intensity[] = ["mild", "moderate", "strong"];
    for (const intensity of intensities) {
      expect(faceImagePath("char-1", "neutral", intensity)).toBe("/faces/char-1/neutral.png");
    }
  });

  it("resolves every generator-used (emotion, intensity) pair to a distinct asset path", () => {
    const fullRange: EmotionKind[] = ["happiness", "sadness", "anger"];
    const moderateStrongOnly: EmotionKind[] = ["fear", "surprise", "disgust", "disappointment", "excitement"];

    for (const character of CHARACTER_APPEARANCES) {
      for (const emotion of fullRange) {
        for (const intensity of ["mild", "moderate", "strong"] as Intensity[]) {
          expect(faceImagePath(character.id, emotion, intensity)).toBe(
            `/faces/${character.id}/${emotion}_${intensity}.png`,
          );
        }
      }
      for (const emotion of moderateStrongOnly) {
        for (const intensity of ["moderate", "strong"] as Intensity[]) {
          expect(faceImagePath(character.id, emotion, intensity)).toBe(
            `/faces/${character.id}/${emotion}_${intensity}.png`,
          );
        }
      }
    }
  });

  it("falls back to the lightest available intensity for an emotion with no mild asset", () => {
    expect(faceImagePath("char-1", "fear", "mild")).toBe("/faces/char-1/fear_moderate.png");
  });
});
