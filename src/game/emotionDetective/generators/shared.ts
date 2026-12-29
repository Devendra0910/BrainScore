import { CHARACTER_APPEARANCES } from "../faces/faceParams";
import { sampleUnique, shuffle, type RandomFn } from "../random";
import type { EmotionKind, FaceOption, Intensity } from "../types";

export function questionId(level: number, seed: number): string {
  return `ed-l${level}-${seed}`;
}

/**
 * The single place that turns "one correct emotion + N distractor emotions"
 * into a shuffled, fully-specified option list with a tracked correct index.
 * Centralising this (rather than each generator re-deriving it) is exactly
 * the kind of duplication that caused off-by-one bugs in earlier games.
 */
export function buildFaceOptions(
  targetEmotion: EmotionKind,
  distractorEmotions: EmotionKind[],
  intensity: Intensity,
  rng: RandomFn,
  excludeCharacterIds: string[] = [],
): { options: FaceOption[]; correctOptionIndex: number } {
  const allEmotions = [targetEmotion, ...distractorEmotions];
  const pool = CHARACTER_APPEARANCES.filter((c) => !excludeCharacterIds.includes(c.id));
  const characters = sampleUnique(pool, allEmotions.length, rng).map((c) => c.id);
  const unshuffled: FaceOption[] = allEmotions.map((emotion, i) => ({
    characterId: characters[i],
    emotion,
    intensity,
  }));

  const order = shuffle(
    unshuffled.map((_, i) => i),
    rng,
  );
  const options = order.map((i) => unshuffled[i]);
  const correctOptionIndex = order.indexOf(0);

  return { options, correctOptionIndex };
}
