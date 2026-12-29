import { generateLevelPlan } from "./engine/permutation";
import type { LevelConfig, LevelPlan } from "./types";

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Independently re-derives and checks every invariant the permutation
 * engine promises (spec section 5/6), rather than trusting the generator's
 * own bookkeeping.
 */
export function validateLevelPlan(plan: LevelPlan): ValidationResult {
  const errors: string[] = [];
  const { config, chestIds, swaps, finalArrangement, finalTreasureSlot, treasureChestId, treasureSwapCount } = plan;

  if (chestIds.length !== config.chestCount) {
    errors.push(`Expected ${config.chestCount} chests, got ${chestIds.length}`);
  }
  if (new Set(chestIds).size !== chestIds.length) {
    errors.push("Chest ids are not unique");
  }
  if (swaps.length !== config.swapCount) {
    errors.push(`Expected ${config.swapCount} swaps, got ${swaps.length}`);
  }

  for (const { slotA, slotB } of swaps) {
    if (slotA === slotB) errors.push(`Swap exchanges slot ${slotA} with itself`);
    if (slotA < 0 || slotA >= config.chestCount || slotB < 0 || slotB >= config.chestCount) {
      errors.push(`Swap references an out-of-range slot (${slotA}, ${slotB})`);
    }
  }

  if (config.chestCount > 2) {
    for (let i = 1; i < swaps.length; i++) {
      const prev = swaps[i - 1];
      const cur = swaps[i];
      const sameUnordered =
        (prev.slotA === cur.slotA && prev.slotB === cur.slotB) || (prev.slotA === cur.slotB && prev.slotB === cur.slotA);
      if (sameUnordered) errors.push(`Swap ${i} immediately reverses swap ${i - 1}`);
    }
  }

  // Re-simulate independently of the generator's own tracked values.
  const simulated = chestIds.slice();
  for (const { slotA, slotB } of swaps) {
    const tmp = simulated[slotA];
    simulated[slotA] = simulated[slotB];
    simulated[slotB] = tmp;
  }
  if (JSON.stringify(simulated) !== JSON.stringify(finalArrangement)) {
    errors.push("finalArrangement does not match independently re-simulated swaps");
  }
  if (finalArrangement[finalTreasureSlot] !== treasureChestId) {
    errors.push("finalTreasureSlot does not point to the treasure chest in finalArrangement");
  }
  if (new Set(finalArrangement).size !== finalArrangement.length) {
    errors.push("finalArrangement contains duplicate chest ids");
  }

  if (treasureSwapCount < 1) {
    errors.push("Treasure chest never participates in any exchange");
  }
  if (treasureSwapCount >= swaps.length && swaps.length > 1) {
    errors.push("Treasure chest moves in every single exchange — pattern is too predictable");
  }

  return { valid: errors.length === 0, errors };
}

/** Rare unlucky draws (e.g. every swap happening to touch the treasure by
 * chance, for swapCount > 1) are regenerated with a fresh derived seed
 * rather than treated as a hard failure. */
export function generateValidatedLevelPlan(config: LevelConfig, seed: number, maxAttempts = 25): LevelPlan {
  let lastErrors: string[] = [];
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const plan = generateLevelPlan(config, seed + attempt * 7919);
    const result = validateLevelPlan(plan);
    if (result.valid) return plan;
    lastErrors = result.errors;
  }
  throw new Error(`Failed to generate a valid level ${config.level} plan after ${maxAttempts} attempts: ${lastErrors.join("; ")}`);
}
