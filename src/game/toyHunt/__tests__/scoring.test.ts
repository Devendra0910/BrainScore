import { describe, expect, it } from "vitest";
import { computeLiveRemainingSeconds, computeToyHuntScore } from "../scoring";

describe("computeToyHuntScore", () => {
  it("matches the spec's worked examples exactly", () => {
    expect(
      computeToyHuntScore({
        levelsCompleted: 10,
        elapsedSeconds: 30,
        incorrectSelections: 0,
      }).finalScore,
    ).toBe(94);

    expect(
      computeToyHuntScore({
        levelsCompleted: 10,
        elapsedSeconds: 45,
        incorrectSelections: 1,
      }).finalScore,
    ).toBe(90);

    expect(
      computeToyHuntScore({
        levelsCompleted: 10,
        elapsedSeconds: 60,
        incorrectSelections: 2,
      }).finalScore,
    ).toBe(86);

    expect(
      computeToyHuntScore({
        levelsCompleted: 9,
        elapsedSeconds: 90,
        incorrectSelections: 0,
      }).finalScore,
    ).toBe(72);

    expect(
      computeToyHuntScore({
        levelsCompleted: 8,
        elapsedSeconds: 90,
        incorrectSelections: 0,
      }).finalScore,
    ).toBe(62);

    expect(
      computeToyHuntScore({
        levelsCompleted: 5,
        elapsedSeconds: 90,
        incorrectSelections: 0,
      }).finalScore,
    ).toBe(32);
  });

  it("clamps effective time to maxDurationSec even with many errors", () => {
    const result = computeToyHuntScore({
      levelsCompleted: 10,
      elapsedSeconds: 80,
      incorrectSelections: 10, // 50s of penalty would push way past 90
    });
    expect(result.effectiveTimeSec).toBe(90);
    expect(result.remainingTimeSec).toBe(0);
  });

  it("never returns a negative final score", () => {
    const result = computeToyHuntScore({
      levelsCompleted: 0,
      elapsedSeconds: 90,
      incorrectSelections: 0,
    });
    expect(result.finalScore).toBe(0);
    expect(result.baseScore).toBe(0);
  });

  it("uses continuous fractional deductions, not 5-second buckets", () => {
    const result = computeToyHuntScore({
      levelsCompleted: 10,
      elapsedSeconds: 31,
      incorrectSelections: 0,
    });
    // effectiveTime = 31, timePenalty = 31/5 = 6.2 (not rounded down to 30/5=6)
    expect(result.timePenalty).toBe(6.2);
    expect(result.finalScore).toBe(93.8);
  });

  it("respects configurable parameters for future calibration", () => {
    const result = computeToyHuntScore({
      levelsCompleted: 4,
      elapsedSeconds: 10,
      incorrectSelections: 1,
      maxDurationSec: 60,
      incorrectPenaltySec: 3,
      pointsPerLevel: 5,
      timePenaltyDivisor: 2,
    });
    // effectiveTime = min(60, 10 + 3*1) = 13
    expect(result.effectiveTimeSec).toBe(13);
    expect(result.baseScore).toBe(20);
    expect(result.timePenalty).toBe(6.5);
    expect(result.finalScore).toBe(13.5);
  });
});

describe("computeLiveRemainingSeconds", () => {
  it("jumps down by the penalty instantly on an incorrect selection", () => {
    const before = computeLiveRemainingSeconds({
      elapsedSeconds: 10,
      incorrectSelections: 0,
    });
    const after = computeLiveRemainingSeconds({
      elapsedSeconds: 10,
      incorrectSelections: 1,
    });
    expect(before).toBe(80);
    expect(after).toBe(75);
  });

  it("never goes below zero", () => {
    expect(
      computeLiveRemainingSeconds({
        elapsedSeconds: 89,
        incorrectSelections: 5,
      }),
    ).toBe(0);
  });
});
