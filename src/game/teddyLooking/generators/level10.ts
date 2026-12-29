import { levelConfigFor } from "../config";
import { createSeededRandom, generateSeed } from "../random";
import type { GeneratedQuestion } from "../types";
import { buildBearPose, placeToys, questionId, TWO_BEAR_POSITIONS, TWO_BEAR_SIZE } from "./shared";

/**
 * Level 10 — shared visual attention: two bears at different positions both
 * look at the same toy. Each bear's gaze is computed independently from its
 * own position toward that one shared target, so the two pupil vectors
 * genuinely differ (converging lines of sight) rather than being identical.
 */
export function generateLevel10(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const cfg = levelConfigFor(10);
  const toys = placeToys(10, rng);

  const targetIndex = Math.floor(rng() * toys.length);
  const target = toys[targetIndex];

  const bearOrange = buildBearPose("bear-orange", TWO_BEAR_POSITIONS[0], target, cfg, "orange", TWO_BEAR_SIZE);
  const bearBlue = buildBearPose("bear-blue", TWO_BEAR_POSITIONS[1], target, cfg, "blue", TWO_BEAR_SIZE);

  return {
    id: questionId(10, seed),
    level: 10,
    type: "shared-attention",
    seed,
    toys,
    targetToyId: target.toyId,
    bears: [bearOrange, bearBlue],
    specifiedCharacterId: null,
    instructionText: "Which toy are both bears looking at?",
    explanation: `Both bears are looking at the ${target.name.toLowerCase()}, from different positions.`,
  };
}
