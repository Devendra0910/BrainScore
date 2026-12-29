import { describe, expect, it } from "vitest";
import { computeAccuracy, computeFinalScore } from "../scoring";

describe("scoring", () => {
  it("computeFinalScore multiplies correct answers by points per level", () => {
    expect(computeFinalScore({ correctAnswers: 10 })).toBe(100);
    expect(computeFinalScore({ correctAnswers: 9 })).toBe(90);
    expect(computeFinalScore({ correctAnswers: 7 })).toBe(70);
    expect(computeFinalScore({ correctAnswers: 5 })).toBe(50);
    expect(computeFinalScore({ correctAnswers: 0 })).toBe(0);
  });

  it("computeAccuracy matches the spec's worked example (7 correct of 7 attempted = 100%)", () => {
    expect(computeAccuracy({ correctAnswers: 7, questionsAttempted: 7 })).toBeCloseTo(100);
  });

  it("computeAccuracy returns null when nothing was attempted", () => {
    expect(computeAccuracy({ correctAnswers: 0, questionsAttempted: 0 })).toBeNull();
  });

  it("computeAccuracy handles partial correctness", () => {
    expect(computeAccuracy({ correctAnswers: 5, questionsAttempted: 10 })).toBeCloseTo(50);
  });
});
