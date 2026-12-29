import { describe, expect, it } from "vitest";
import { DEFAULT_LEVEL_CONFIGS, PRACTICE_LEVEL_CONFIG } from "../config";
import { applySwaps, generateLevelPlan, generateSwapSequence } from "../engine/permutation";
import { createSeededRandom } from "../random";
import { validateLevelPlan } from "../validation";

const ALL_CONFIGS = [...DEFAULT_LEVEL_CONFIGS, PRACTICE_LEVEL_CONFIG];
const SEEDS = 150;

describe("generateSwapSequence — constraints across every level config and many seeds", () => {
  for (const config of ALL_CONFIGS) {
    it(`level ${config.level}: never swaps a slot with itself, never immediately reverses, limits repeats`, () => {
      for (let seed = 1; seed <= SEEDS; seed++) {
        const rng = createSeededRandom(seed * 104729 + config.level);
        const initialTreasureSlot = Math.floor(rng() * config.chestCount);
        const { swaps, finalTreasureSlot, treasureSwapCount } = generateSwapSequence(
          config.chestCount,
          config.swapCount,
          initialTreasureSlot,
          rng,
        );

        expect(swaps).toHaveLength(config.swapCount);
        for (const { slotA, slotB } of swaps) {
          expect(slotA).not.toBe(slotB);
          expect(slotA).toBeGreaterThanOrEqual(0);
          expect(slotA).toBeLessThan(config.chestCount);
          expect(slotB).toBeGreaterThanOrEqual(0);
          expect(slotB).toBeLessThan(config.chestCount);
        }

        if (config.chestCount > 2) {
          for (let i = 1; i < swaps.length; i++) {
            const prev = swaps[i - 1];
            const cur = swaps[i];
            const sameUnordered =
              (prev.slotA === cur.slotA && prev.slotB === cur.slotB) ||
              (prev.slotA === cur.slotB && prev.slotB === cur.slotA);
            expect(sameUnordered).toBe(false);
          }
        }

        expect(treasureSwapCount).toBeGreaterThanOrEqual(1);
        expect(finalTreasureSlot).toBeGreaterThanOrEqual(0);
        expect(finalTreasureSlot).toBeLessThan(config.chestCount);
      }
    });

    it(`level ${config.level}: does not move the treasure on every single exchange when swapCount > 1`, () => {
      if (config.swapCount <= 1) return;
      let sawPartialInvolvement = false;
      for (let seed = 1; seed <= SEEDS; seed++) {
        const rng = createSeededRandom(seed * 7919 + config.level);
        const initialTreasureSlot = Math.floor(rng() * config.chestCount);
        const { treasureSwapCount } = generateSwapSequence(config.chestCount, config.swapCount, initialTreasureSlot, rng);
        if (treasureSwapCount < config.swapCount) sawPartialInvolvement = true;
      }
      expect(sawPartialInvolvement).toBe(true);
    });
  }
});

describe("applySwaps", () => {
  it("applies swaps in order and is independently reproducible", () => {
    const initial = ["a", "b", "c", "d"];
    const result = applySwaps(initial, [
      { slotA: 0, slotB: 1 },
      { slotA: 1, slotB: 2 },
    ]);
    // 0<->1: [b,a,c,d]; then 1<->2: [b,c,a,d]
    expect(result).toEqual(["b", "c", "a", "d"]);
    expect(initial).toEqual(["a", "b", "c", "d"]); // does not mutate input
  });
});

describe("generateLevelPlan + validateLevelPlan — every level config, many seeds", () => {
  for (const config of ALL_CONFIGS) {
    it(`level ${config.level} always produces a valid, correctly-simulated plan`, () => {
      for (let seed = 1; seed <= SEEDS; seed++) {
        const plan = generateLevelPlan(config, seed * 104729 + config.level);
        const result = validateLevelPlan(plan);
        // Only assert hard correctness invariants here — the "not every swap"
        // balance check can occasionally fail by chance for a single seed;
        // that's exactly what generateValidatedLevelPlan's retry is for.
        const hardErrors = result.errors.filter((e) => !e.includes("too predictable"));
        expect(hardErrors, result.errors.join("; ")).toHaveLength(0);
        expect(plan.finalArrangement[plan.finalTreasureSlot]).toBe(plan.treasureChestId);
      }
    });
  }
});
