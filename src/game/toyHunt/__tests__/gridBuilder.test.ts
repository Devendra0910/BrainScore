import { describe, expect, it } from "vitest";
import { buildLevelRound } from "../gridBuilder";
import type { ToyDefinition } from "../types";

const LIBRARY: ToyDefinition[] = Array.from({ length: 121 }, (_, i) => ({
  id: `toy_${String(i + 1).padStart(3, "0")}`,
  name: `Toy ${i + 1}`,
  category: "vehicles",
  asset: `/toys/toy_${String(i + 1).padStart(3, "0")}.webp`,
}));

describe("buildLevelRound", () => {
  it("selects exactly the requested number of distinct objects", () => {
    const round = buildLevelRound(LIBRARY, 16, 1);
    expect(round.gridObjectIds).toHaveLength(16);
    expect(new Set(round.gridObjectIds).size).toBe(16);
  });

  it("ensures exactly one instance of the target exists in the grid", () => {
    const round = buildLevelRound(LIBRARY, 25, 2);
    const occurrences = round.gridObjectIds.filter(
      (id) => id === round.targetObjectId,
    );
    expect(occurrences).toHaveLength(1);
  });

  it("places the target at the recorded position", () => {
    const round = buildLevelRound(LIBRARY, 9, 3);
    expect(round.gridObjectIds[round.targetPosition]).toBe(
      round.targetObjectId,
    );
  });

  it("is reproducible from the stored seed", () => {
    const a = buildLevelRound(LIBRARY, 49, 777);
    const b = buildLevelRound(LIBRARY, 49, 777);
    expect(a).toEqual(b);
  });

  it("level 10 can display all 121 objects", () => {
    const round = buildLevelRound(LIBRARY, 121, 10);
    expect(round.gridObjectIds).toHaveLength(121);
    expect(new Set(round.gridObjectIds).size).toBe(121);
  });

  it("target position is uniformly distributed across many rounds", () => {
    const positionCounts = new Array(4).fill(0);
    for (let seed = 0; seed < 2000; seed++) {
      const round = buildLevelRound(LIBRARY, 4, seed);
      positionCounts[round.targetPosition]++;
    }
    // With 2000 trials over 4 slots, expect ~500 each; allow generous tolerance.
    for (const count of positionCounts) {
      expect(count).toBeGreaterThan(350);
      expect(count).toBeLessThan(650);
    }
  });
});
