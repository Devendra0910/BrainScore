import { ANIMAL_COLLECTION } from "./animals";
import { sampleUnique, shuffle } from "./random";
import type { AnimalId } from "./types";

export interface SubtestRound {
  targetAnimalIds: AnimalId[];
  recognitionGridOrder: AnimalId[];
}

/**
 * Builds one subtest round: N unique target animals sampled from the full
 * pool, plus a shuffled grid containing every pool animal exactly once
 * (targets + distractors). Randomised independently on every call so
 * repeated attempts, and Q1.1 vs Q1.2 within the same attempt, never reuse
 * the same arrangement.
 */
export function buildSubtestRound(numTargetAnimals: number): SubtestRound {
  const allIds = ANIMAL_COLLECTION.map((a) => a.id);
  const targetAnimalIds = sampleUnique(allIds, numTargetAnimals);
  const recognitionGridOrder = shuffle(allIds);
  return { targetAnimalIds, recognitionGridOrder };
}
