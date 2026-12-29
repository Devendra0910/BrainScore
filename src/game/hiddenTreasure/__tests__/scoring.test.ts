import { describe, expect, it } from "vitest";
import { computeAccuracy, computeAverageCorrectResponseTime, computeFinalScore, computeLayoutSubscores } from "../scoring";
import type { LevelAttemptData } from "../types";

function level(overrides: Partial<LevelAttemptData>): LevelAttemptData {
  return {
    level: 1,
    chestCount: 2,
    rows: 1,
    cols: 2,
    initialTreasurePosition: 0,
    treasureChestId: "chest-1-0",
    swaps: [{ slotA: 0, slotB: 1 }],
    treasureSwapCount: 1,
    swapDurationMs: 1100,
    animationStartedAt: "2026-01-01T00:00:00.000Z",
    animationEndedAt: "2026-01-01T00:00:01.000Z",
    finalArrangement: ["chest-1-1", "chest-1-0"],
    correctFinalPosition: 1,
    selectedChestId: "chest-1-0",
    selectedPosition: 1,
    correctness: true,
    diamondRevealedAt: "2026-01-01T00:00:00.000Z",
    responseAvailableAt: "2026-01-01T00:00:01.000Z",
    respondedAt: "2026-01-01T00:00:02.000Z",
    responseLatencyMs: 1000,
    completionStatus: "correct",
    ...overrides,
  };
}

describe("computeFinalScore", () => {
  it("awards 10 points per correct level (spec section 11 examples)", () => {
    expect(computeFinalScore({ correctAnswers: 10 })).toBe(100);
    expect(computeFinalScore({ correctAnswers: 8 })).toBe(80);
    expect(computeFinalScore({ correctAnswers: 5 })).toBe(50);
    expect(computeFinalScore({ correctAnswers: 0 })).toBe(0);
  });
});

describe("computeAccuracy", () => {
  it("returns null when nothing was attempted", () => {
    expect(computeAccuracy({ correct: 0, attempted: 0 })).toBeNull();
  });
});

describe("computeAverageCorrectResponseTime", () => {
  it("averages only correct levels' latencies", () => {
    const levels = [
      level({ level: 1, completionStatus: "correct", responseLatencyMs: 1000 }),
      level({ level: 2, completionStatus: "correct", responseLatencyMs: 3000 }),
      level({ level: 3, completionStatus: "incorrect", responseLatencyMs: 50, correctness: false }),
      level({ level: 4, completionStatus: "unanswered", responseLatencyMs: null, correctness: null }),
    ];
    expect(computeAverageCorrectResponseTime(levels)).toBeCloseTo(2000, 5);
  });

  it("returns null with no correct answers", () => {
    expect(computeAverageCorrectResponseTime([level({ completionStatus: "incorrect", correctness: false })])).toBeNull();
  });
});

describe("computeLayoutSubscores", () => {
  it("separates horizontal (rows===1) levels from 2D grid levels", () => {
    const levels = [
      level({ level: 1, rows: 1, completionStatus: "correct" }),
      level({ level: 2, rows: 1, completionStatus: "incorrect", correctness: false }),
      level({ level: 7, rows: 2, completionStatus: "correct" }),
      level({ level: 9, rows: 3, completionStatus: "unanswered", correctness: null }),
    ];
    const result = computeLayoutSubscores(levels);
    expect(result.horizontal.attempted).toBe(2);
    expect(result.horizontal.correct).toBe(1);
    expect(result.twoDimensional.attempted).toBe(1); // unanswered level 9 excluded from attempted
    expect(result.twoDimensional.correct).toBe(1);
  });
});
