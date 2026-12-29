import {
  createSeededRandom,
  generateSeed,
  sampleUniqueWithRandom,
} from "./random";
import type { ToyDefinition } from "./types";

export interface LevelRound {
  seed: number;
  targetObjectId: string;
  gridObjectIds: string[];
  targetPosition: number;
}

/**
 * Builds one level's round: `objectCount` distinct objects sampled from the
 * library (exactly one instance each, no repeats within the grid), in a
 * uniformly randomised order, with one of them picked as the target at a
 * uniformly random position. The seed is returned so the round can be
 * reproduced later (section 7).
 */
export function buildLevelRound(
  library: readonly ToyDefinition[],
  objectCount: number,
  seed: number = generateSeed(),
): LevelRound {
  const rng = createSeededRandom(seed);
  const allIds = library.map((t) => t.id);
  const gridObjectIds = sampleUniqueWithRandom(allIds, objectCount, rng);
  const targetPosition = Math.floor(rng() * gridObjectIds.length);
  const targetObjectId = gridObjectIds[targetPosition];

  return { seed, targetObjectId, gridObjectIds, targetPosition };
}
