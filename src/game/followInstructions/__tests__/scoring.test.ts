import { describe, expect, it } from "vitest";
import {
  classifyError,
  computeAccuracy,
  computeFinalScore,
  computeSubdomainScore,
  countCorrectObjects,
  countCorrectPositions,
  evaluateResponse,
  isSequenceError,
  refineErrorClassification,
} from "../scoring";
import type { QuestionAttemptData } from "../types";

describe("evaluateResponse", () => {
  it("requires exact order and exact length", () => {
    expect(evaluateResponse(["a", "b", "c"], ["a", "b", "c"])).toBe(true);
    expect(evaluateResponse(["a", "b", "c"], ["b", "a", "c"])).toBe(false);
    expect(evaluateResponse(["a", "b"], ["a", "b", "c"])).toBe(false);
  });
});

describe("isSequenceError — spec section 13 worked example (apple->duck->car)", () => {
  const expected = ["apple", "duck", "car"];

  it("flags the exact spec example: duck->apple->car as a sequence error", () => {
    const selected = ["duck", "apple", "car"];
    expect(evaluateResponse(expected, selected)).toBe(false);
    expect(isSequenceError(expected, selected)).toBe(true);
    expect(countCorrectObjects(expected, selected)).toBe(3);
    expect(countCorrectPositions(expected, selected)).toBe(1); // only "car" lands in position
  });

  it("is false when the correct sequence was actually selected", () => {
    expect(isSequenceError(expected, expected)).toBe(false);
  });

  it("is false when an object was substituted, not just reordered", () => {
    expect(isSequenceError(expected, ["duck", "banana", "car"])).toBe(false);
  });

  it("is false when a duplicate selection masks a real omission", () => {
    expect(isSequenceError(expected, ["apple", "apple", "car"])).toBe(false);
  });
});

describe("classifyError + refineErrorClassification", () => {
  it("returns null (no error) for a correct completed response", () => {
    const base = classifyError(["a", "b"], ["a", "b"], "completed");
    expect(base).toBeNull();
  });

  it("classifies a reordered-but-complete response as a sequence error", () => {
    expect(classifyError(["a", "b"], ["b", "a"], "completed")).toBe("sequence_error");
  });

  it("classifies a wrong-object response as a generic object selection error, refined per level", () => {
    const base = classifyError(["a", "b"], ["a", "x"], "completed");
    expect(base).toBe("object_selection_error");
    expect(refineErrorClassification(2, base)).toBe("attribute_error");
    expect(refineErrorClassification(5, base)).toBe("spatial_error");
    expect(refineErrorClassification(6, base)).toBe("negation_error");
    expect(refineErrorClassification(1, base)).toBe("object_selection_error");
  });

  it("never refines a sequence error into an attribute/spatial/negation category", () => {
    expect(refineErrorClassification(8, "sequence_error")).toBe("sequence_error");
  });

  it("classifies timeout/no-response states directly", () => {
    expect(classifyError(["a"], [], "unanswered")).toBe("unanswered");
    expect(classifyError(["a", "b"], ["a"], "incomplete")).toBe("incomplete_response");
  });
});

function q(overrides: Partial<QuestionAttemptData>): QuestionAttemptData {
  return {
    questionId: "x",
    level: 1,
    subdomain: "object_attribute",
    instructionTemplateId: "t",
    instructionLanguage: "en",
    instructionText: "Touch the apple.",
    objects: [],
    objectPositions: [],
    expectedSequence: ["a"],
    requiredSelections: 1,
    selections: [],
    correctness: true,
    errorClassification: null,
    isSequenceError: false,
    correctObjectCount: 1,
    correctPositionalCount: 1,
    replayCount: 0,
    replayDurationMs: 0,
    questionDisplayedAt: "2026-01-01T00:00:00.000Z",
    audioStartAt: "2026-01-01T00:00:00.000Z",
    audioEndAt: "2026-01-01T00:00:01.000Z",
    firstSelectionAt: "2026-01-01T00:00:02.000Z",
    finalSelectionAt: "2026-01-01T00:00:02.000Z",
    activeResponseTimeMs: 1000,
    completionStatus: "completed",
    ...overrides,
  };
}

describe("computeFinalScore", () => {
  it("awards 10 points per correct question (max 100 across 10 levels)", () => {
    expect(computeFinalScore({ correctQuestions: 10 })).toBe(100);
    expect(computeFinalScore({ correctQuestions: 6 })).toBe(60);
    expect(computeFinalScore({ correctQuestions: 0 })).toBe(0);
  });
});

describe("computeAccuracy", () => {
  it("returns null when nothing was attempted", () => {
    expect(computeAccuracy({ correct: 0, attempted: 0 })).toBeNull();
  });
});

describe("computeSubdomainScore", () => {
  it("divides by the fixed subdomain size, not by how many were attempted", () => {
    const questions = [
      q({ level: 1, subdomain: "object_attribute", correctness: true, selections: [{ objectId: "a", timestamp: "t" }] }),
      q({ level: 2, subdomain: "object_attribute", correctness: false, selections: [{ objectId: "b", timestamp: "t" }] }),
    ];
    const result = computeSubdomainScore(questions, "object_attribute");
    expect(result.correct).toBe(1);
    expect(result.attempted).toBe(2);
    expect(result.scorePercent).toBeCloseTo(25, 5); // 1/4 levels, not 1/2 attempted
  });
});
