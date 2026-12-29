import type { EmotionKind, Intensity } from "../types";

/** Every (emotion, intensity) pair with a rendered asset (spec section 7,
 * narrowed to what the generators in ./generators actually request) —
 * "neutral" has no intensity variants and "confusion" is never generated. */
const ASSET_KEY: Partial<Record<EmotionKind, Intensity[]>> = {
  happiness: ["mild", "moderate", "strong"],
  sadness: ["mild", "moderate", "strong"],
  anger: ["mild", "moderate", "strong"],
  fear: ["moderate", "strong"],
  surprise: ["moderate", "strong"],
  disgust: ["moderate", "strong"],
  disappointment: ["moderate", "strong"],
  excitement: ["moderate", "strong"],
};

/** Resolves a character + emotion + intensity to its generated portrait
 * under public/faces. Neutral ignores intensity — it has only one asset. */
export function faceImagePath(characterId: string, emotion: EmotionKind, intensity: Intensity): string {
  if (emotion === "neutral") return `/faces/${characterId}/neutral.png`;
  const available = ASSET_KEY[emotion];
  if (!available) throw new Error(`No face asset for emotion "${emotion}"`);
  const resolvedIntensity = available.includes(intensity) ? intensity : available[0];
  return `/faces/${characterId}/${emotion}_${resolvedIntensity}.png`;
}
