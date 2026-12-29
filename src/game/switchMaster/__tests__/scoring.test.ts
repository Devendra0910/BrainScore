import { describe, expect, it } from "vitest";
import {
  computeConflictSwitchAccuracy,
  computeFinalScore,
  computeMaintenanceAccuracy,
  computeNonConflictSwitchAccuracy,
  computeOverallAccuracy,
  computePreviousRuleErrors,
  computeRuleAccuracy,
  computeSwitchAccuracy,
  computeSwitchCost,
} from "../scoring";
import type { QuestionAttemptData, SortRule } from "../types";

function q(overrides: Partial<QuestionAttemptData>): QuestionAttemptData {
  return {
    questionId: `sm-q${overrides.questionNumber ?? 1}`,
    questionNumber: 1,
    activeRule: "colour",
    previousRule: null,
    target: { colour: 0, shape: 0, size: 0 },
    references: [{ colour: 0, shape: 0, size: 0 }, { colour: 1, shape: 1, size: 1 }],
    answerOptionOrder: [0, 1],
    correctAnswerIndex: 0,
    previousRuleAnswerIndex: null,
    selectedAnswerIndex: 0,
    wasCorrect: true,
    isInitialTrial: false,
    isSwitchTrial: false,
    isMaintenanceTrial: false,
    isConflictTrial: false,
    isPreviousRuleError: false,
    ruleCueDisplayedAt: "2026-01-01T00:00:00.000Z",
    targetDisplayedAt: "2026-01-01T00:00:00.000Z",
    answeredAt: "2026-01-01T00:00:01.000Z",
    responseTimeMs: 1000,
    instructionAudioDurationMs: 0,
    ...overrides,
  };
}

describe("computeFinalScore", () => {
  it("awards 5 points per correct answer by default", () => {
    expect(computeFinalScore({ correctAnswers: 20 })).toBe(100);
    expect(computeFinalScore({ correctAnswers: 12 })).toBe(60);
    expect(computeFinalScore({ correctAnswers: 0 })).toBe(0);
  });
});

describe("accuracy groupings", () => {
  it("computes overall accuracy across attempted questions only", () => {
    const questions = [
      q({ questionNumber: 1, wasCorrect: true }),
      q({ questionNumber: 2, wasCorrect: false }),
      q({ questionNumber: 3, wasCorrect: null, selectedAnswerIndex: null }), // unanswered
    ];
    expect(computeOverallAccuracy(questions)).toBeCloseTo(50, 5);
  });

  it("returns null overall accuracy when nothing was attempted", () => {
    expect(computeOverallAccuracy([])).toBeNull();
  });

  it("separates switch vs. maintenance accuracy", () => {
    const questions = [
      q({ questionNumber: 1, isInitialTrial: true, wasCorrect: true }),
      q({ questionNumber: 2, isSwitchTrial: true, wasCorrect: true }),
      q({ questionNumber: 3, isSwitchTrial: true, wasCorrect: false }),
      q({ questionNumber: 4, isMaintenanceTrial: true, wasCorrect: true }),
    ];
    expect(computeSwitchAccuracy(questions)).toBeCloseTo(50, 5);
    expect(computeMaintenanceAccuracy(questions)).toBeCloseTo(100, 5);
  });

  it("separates conflict-switch vs. non-conflict-switch accuracy", () => {
    const questions = [
      q({ questionNumber: 1, isSwitchTrial: true, isConflictTrial: true, wasCorrect: true }),
      q({ questionNumber: 2, isSwitchTrial: true, isConflictTrial: true, wasCorrect: false }),
      q({ questionNumber: 3, isSwitchTrial: true, isConflictTrial: false, wasCorrect: true }),
    ];
    expect(computeConflictSwitchAccuracy(questions)).toBeCloseTo(50, 5);
    expect(computeNonConflictSwitchAccuracy(questions)).toBeCloseTo(100, 5);
  });
});

describe("computeSwitchCost", () => {
  it("compares mean/median response time of correct switch vs. correct maintenance trials", () => {
    const questions = [
      q({ questionNumber: 1, isSwitchTrial: true, wasCorrect: true, responseTimeMs: 2000 }),
      q({ questionNumber: 2, isSwitchTrial: true, wasCorrect: true, responseTimeMs: 2800 }),
      q({ questionNumber: 3, isMaintenanceTrial: true, wasCorrect: true, responseTimeMs: 1600 }),
      q({ questionNumber: 4, isMaintenanceTrial: true, wasCorrect: true, responseTimeMs: 1600 }),
      // Incorrect/unanswered trials must not pollute either mean.
      q({ questionNumber: 5, isSwitchTrial: true, wasCorrect: false, responseTimeMs: 50 }),
    ];
    const result = computeSwitchCost(questions);
    expect(result.meanCorrectSwitchResponseTimeMs).toBeCloseTo(2400, 5);
    expect(result.meanCorrectMaintenanceResponseTimeMs).toBeCloseTo(1600, 5);
    expect(result.estimatedSwitchCostMs).toBeCloseTo(800, 5);
    expect(result.medianCorrectMaintenanceResponseTimeMs).toBeCloseTo(1600, 5);
  });

  it("returns null switch cost when either group has no valid trials", () => {
    const questions = [q({ questionNumber: 1, isSwitchTrial: true, wasCorrect: true, responseTimeMs: 1000 })];
    const result = computeSwitchCost(questions);
    expect(result.meanCorrectMaintenanceResponseTimeMs).toBeNull();
    expect(result.estimatedSwitchCostMs).toBeNull();
  });
});

describe("computeRuleAccuracy", () => {
  it("reports accuracy separately for colour, shape, and size", () => {
    const questions = [
      q({ questionNumber: 1, activeRule: "colour", wasCorrect: true }),
      q({ questionNumber: 2, activeRule: "colour", wasCorrect: false }),
      q({ questionNumber: 3, activeRule: "shape", wasCorrect: true }),
    ];
    const result = computeRuleAccuracy(questions);
    const byRule = new Map(result.map((r) => [r.rule, r]));
    expect(byRule.get("colour" as SortRule)!.accuracy).toBeCloseTo(50, 5);
    expect(byRule.get("shape" as SortRule)!.accuracy).toBeCloseTo(100, 5);
    expect(byRule.get("size" as SortRule)!.accuracy).toBeNull();
  });
});

describe("computePreviousRuleErrors", () => {
  it("counts only conflict-switch trials flagged as previous-rule errors", () => {
    const questions = [
      q({ questionNumber: 1, isSwitchTrial: true, isConflictTrial: true, isPreviousRuleError: true, wasCorrect: false }),
      q({ questionNumber: 2, isSwitchTrial: true, isConflictTrial: true, isPreviousRuleError: false, wasCorrect: true }),
      q({ questionNumber: 3, isSwitchTrial: true, isConflictTrial: false, isPreviousRuleError: false, wasCorrect: true }),
    ];
    const result = computePreviousRuleErrors(questions);
    expect(result.count).toBe(1);
    expect(result.attemptedConflictSwitchTrials).toBe(2);
    expect(result.rate).toBeCloseTo(0.5, 5);
  });

  it("returns a null rate when no conflict-switch trials were attempted", () => {
    expect(computePreviousRuleErrors([]).rate).toBeNull();
  });
});
