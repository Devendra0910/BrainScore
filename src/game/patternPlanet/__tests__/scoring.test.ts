import { describe, expect, it } from "vitest";
import { computeAccuracy, computeFinalScore } from "../scoring";

describe("computeFinalScore", () => {
  it("matches the spec's worked examples exactly", () => {
    expect(computeFinalScore({ levelsCompleted: 1 })).toBe(10);
    expect(computeFinalScore({ levelsCompleted: 3 })).toBe(30);
    expect(computeFinalScore({ levelsCompleted: 5 })).toBe(50);
    expect(computeFinalScore({ levelsCompleted: 7 })).toBe(70);
    expect(computeFinalScore({ levelsCompleted: 9 })).toBe(90);
    expect(computeFinalScore({ levelsCompleted: 10 })).toBe(100);
  });

  it("returns 0 for zero levels completed", () => {
    expect(computeFinalScore({ levelsCompleted: 0 })).toBe(0);
  });

  it("respects a configurable points-per-level for future calibration", () => {
    expect(computeFinalScore({ levelsCompleted: 4, pointsPerLevel: 5 })).toBe(20);
  });
});

describe("computeAccuracy", () => {
  it("computes correct/total as a percentage", () => {
    expect(computeAccuracy({ correctAnswers: 8, totalAttempts: 10 })).toBe(80);
    expect(computeAccuracy({ correctAnswers: 1, totalAttempts: 3 })).toBeCloseTo(33.33, 1);
  });

  it("returns null when no attempts were made, rather than dividing by zero", () => {
    expect(computeAccuracy({ correctAnswers: 0, totalAttempts: 0 })).toBeNull();
  });

  it("returns 100 when every attempt was correct", () => {
    expect(computeAccuracy({ correctAnswers: 5, totalAttempts: 5 })).toBe(100);
  });
});
