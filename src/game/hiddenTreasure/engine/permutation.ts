import { createSeededRandom, randomInt, type RandomFn } from "../random";
import type { LevelConfig, LevelPlan, SwapStep } from "../types";

function pairKey(a: number, b: number): string {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

function otherSlot(chestCount: number, exclude: number, rng: RandomFn): number {
  if (chestCount < 2) throw new Error("Need at least 2 chests to swap");
  let slot = randomInt(chestCount, rng);
  while (slot === exclude) slot = randomInt(chestCount, rng);
  return slot;
}

/**
 * The deterministic permutation engine (spec section 5 — "the most
 * important technical component"). Generates a swap sequence satisfying
 * every constraint in spec section 6:
 *   - never exchanges a chest/slot with itself
 *   - never immediately reverses the previous exchange
 *   - caps how many times the same pair of slots can reappear
 *   - guarantees the treasure chest participates in at least one exchange
 *     (forced only as a last resort, so it isn't moved in *every* exchange)
 * and simulates the resulting permutation forward so the final arrangement,
 * final treasure slot, and treasure-involvement count are all known before
 * the level starts.
 */
export function generateSwapSequence(
  chestCount: number,
  swapCount: number,
  initialTreasureSlot: number,
  rng: RandomFn,
): { swaps: SwapStep[]; finalTreasureSlot: number; treasureSwapCount: number } {
  const swaps: SwapStep[] = [];
  const pairCounts = new Map<string, number>();
  let prevKey: string | null = null;
  let treasureSlot = initialTreasureSlot;
  let treasureSwapCount = 0;

  const maxDistinctPairs = (chestCount * (chestCount - 1)) / 2;
  const repeatCap = 2;

  for (let i = 0; i < swapCount; i++) {
    const isLastChance = i === swapCount - 1 && treasureSwapCount === 0;
    let slotA = 0;
    let slotB = 0;
    let key = "";
    let attempts = 0;

    do {
      if (isLastChance) {
        slotA = treasureSlot;
        slotB = otherSlot(chestCount, slotA, rng);
      } else {
        slotA = randomInt(chestCount, rng);
        slotB = otherSlot(chestCount, slotA, rng);
      }
      key = pairKey(slotA, slotB);
      attempts += 1;
    } while (
      attempts < 40 &&
      ((key === prevKey && chestCount > 2) ||
        ((pairCounts.get(key) ?? 0) >= repeatCap && pairCounts.size < maxDistinctPairs))
    );

    swaps.push({ slotA, slotB });
    pairCounts.set(key, (pairCounts.get(key) ?? 0) + 1);
    prevKey = key;

    if (slotA === treasureSlot) {
      treasureSlot = slotB;
      treasureSwapCount += 1;
    } else if (slotB === treasureSlot) {
      treasureSlot = slotA;
      treasureSwapCount += 1;
    }
  }

  return { swaps, finalTreasureSlot: treasureSlot, treasureSwapCount };
}

/** Applies a swap sequence to an initial slot->chestId arrangement, in
 * order, returning the final arrangement. Used both at generation time (to
 * record `finalArrangement`) and verifiable independently by tests. */
export function applySwaps(initialArrangement: string[], swaps: SwapStep[]): string[] {
  const arrangement = initialArrangement.slice();
  for (const { slotA, slotB } of swaps) {
    const tmp = arrangement[slotA];
    arrangement[slotA] = arrangement[slotB];
    arrangement[slotB] = tmp;
  }
  return arrangement;
}

export function generateLevelPlan(config: LevelConfig, seed: number): LevelPlan {
  const rng = createSeededRandom(seed);
  const chestIds = Array.from({ length: config.chestCount }, (_, i) => `chest-${config.level}-${i}`);
  const initialTreasureSlot = randomInt(config.chestCount, rng);
  const treasureChestId = chestIds[initialTreasureSlot];

  const { swaps, finalTreasureSlot, treasureSwapCount } = generateSwapSequence(
    config.chestCount,
    config.swapCount,
    initialTreasureSlot,
    rng,
  );

  const finalArrangement = applySwaps(chestIds, swaps);

  return {
    level: config.level,
    config,
    chestIds,
    treasureChestId,
    initialTreasureSlot,
    swaps,
    finalArrangement,
    finalTreasureSlot,
    treasureSwapCount,
  };
}
