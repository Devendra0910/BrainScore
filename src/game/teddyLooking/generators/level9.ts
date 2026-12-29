import { levelConfigFor } from "../config";
import { createSeededRandom, generateSeed, pick } from "../random";
import type { GeneratedQuestion } from "../types";
import { buildBearPose, placeToys, questionId, TWO_BEAR_POSITIONS, TWO_BEAR_SIZE } from "./shared";

/**
 * Level 9 — selective social attention: two bears, each looking at a
 * different toy. The player must follow the gaze of whichever bear is
 * specified (by bow-tie colour) and ignore the other bear's gaze entirely.
 */
export function generateLevel9(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const cfg = levelConfigFor(9);
  const toys = placeToys(9, rng);

  const primaryIndex = Math.floor(rng() * toys.length);
  const primaryTarget = toys[primaryIndex];
  const secondaryTarget = pick(
    toys.filter((_, i) => i !== primaryIndex),
    rng,
  );

  // Randomise which bear is specified so the orange bow tie is never a
  // reliable shortcut to the answer on its own.
  const orangeIsSpecified = rng() < 0.5;
  const specifiedCharacterId = orangeIsSpecified ? "bear-orange" : "bear-blue";

  const orangeTarget = orangeIsSpecified ? primaryTarget : secondaryTarget;
  const blueTarget = orangeIsSpecified ? secondaryTarget : primaryTarget;

  const bearOrange = buildBearPose(
    "bear-orange",
    TWO_BEAR_POSITIONS[0],
    orangeTarget,
    cfg,
    "orange",
    TWO_BEAR_SIZE,
  );
  const bearBlue = buildBearPose(
    "bear-blue",
    TWO_BEAR_POSITIONS[1],
    blueTarget,
    cfg,
    "blue",
    TWO_BEAR_SIZE,
  );

  const specifiedLabel = orangeIsSpecified ? "ORANGE" : "BLUE";

  return {
    id: questionId(9, seed),
    level: 9,
    type: "selective-attention",
    seed,
    toys,
    targetToyId: primaryTarget.toyId,
    bears: [bearOrange, bearBlue],
    specifiedCharacterId,
    instructionText: `Which toy is the bear with the ${specifiedLabel} bow tie looking at?`,
    explanation: `The ${specifiedLabel.toLowerCase()}-bow-tie bear is looking at the ${primaryTarget.name.toLowerCase()}; the other bear's gaze should be ignored.`,
  };
}
