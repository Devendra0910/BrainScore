import { describe, expect, it } from "vitest";
import { generateQuestionSequence } from "../generators";
import { validateQuestion, validateSequence } from "../validation";
import type { GeneratedQuestion } from "../types";

function baseQuestion(overrides: Partial<GeneratedQuestion> = {}): GeneratedQuestion {
  return {
    id: "sm-q1",
    questionNumber: 1,
    activeRule: "colour",
    previousRule: null,
    trialType: "initial",
    target: { colour: 0, shape: 1, size: 1 },
    references: [{ colour: 0, shape: 0, size: 0 }, { colour: 1, shape: 1, size: 1 }],
    answerOptionOrder: [0, 1],
    options: [{ colour: 0, shape: 0, size: 0 }, { colour: 1, shape: 1, size: 1 }],
    correctOptionIndex: 0,
    previousRuleOptionIndex: null,
    isConflictTrial: false,
    instructionText: "Match by colour!",
    ...overrides,
  };
}

describe("validateQuestion", () => {
  it("accepts a well-formed question", () => {
    expect(validateQuestion(baseQuestion()).valid).toBe(true);
  });

  it("rejects reference objects that share an attribute", () => {
    const q = baseQuestion({ options: [{ colour: 0, shape: 0, size: 0 }, { colour: 0, shape: 1, size: 1 }] });
    const result = validateQuestion(q);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("colour"))).toBe(true);
  });

  it("rejects a correctOptionIndex that contradicts the active rule", () => {
    const q = baseQuestion({ correctOptionIndex: 1 }); // target.colour=0 matches options[0], not [1]
    const result = validateQuestion(q);
    expect(result.valid).toBe(false);
  });

  it("rejects a non-null previousRuleOptionIndex when there is no previous rule", () => {
    const q = baseQuestion({ previousRuleOptionIndex: 0 });
    expect(validateQuestion(q).valid).toBe(false);
  });

  it("rejects an isConflictTrial flag that contradicts the recomputed value", () => {
    const q = baseQuestion({
      trialType: "switch",
      previousRule: "shape",
      previousRuleOptionIndex: 0, // same as correctOptionIndex(0) -> should be non-conflict
      isConflictTrial: true,
    });
    expect(validateQuestion(q).valid).toBe(false);
  });

  it("rejects empty instruction text", () => {
    expect(validateQuestion(baseQuestion({ instructionText: "  " })).valid).toBe(false);
  });
});

describe("validateSequence", () => {
  it("accepts a real generated sequence", () => {
    const questions = generateQuestionSequence(7);
    expect(validateSequence(questions).valid).toBe(true);
  });

  it("rejects a sequence whose rule at some position doesn't match the configured sequence", () => {
    const questions = generateQuestionSequence(7);
    const tampered = questions.map((q, i) => (i === 4 ? { ...q, activeRule: "size" as const } : q));
    const result = validateSequence(tampered);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("Question 5"))).toBe(true);
  });

  it("rejects a sequence with the wrong number of questions", () => {
    const questions = generateQuestionSequence(7).slice(0, 10);
    expect(validateSequence(questions).valid).toBe(false);
  });

  it("rejects a sequence where every correct answer lands at the same position", () => {
    const questions = generateQuestionSequence(7).map((q) => ({ ...q, correctOptionIndex: 0 as const }));
    const result = validateSequence(questions);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("unbalanced"))).toBe(true);
  });
});
