import { describe, expect, it } from "vitest";
import { DEFAULT_CONFLICT_SWITCH_QUESTION_NUMBERS, DEFAULT_RULE_SEQUENCE } from "../config";
import { buildPracticeQuestion, generateFullQuestionSet, generateQuestionSequence } from "../generators";
import { validateQuestion, validateSequence } from "../validation";
import { getCorrectAnswer } from "../objects";
import { PRACTICE_RULE_ORDER } from "../config";

const SEEDS = 150;

describe("generateQuestionSequence — validity across many seeds", () => {
  for (let i = 1; i <= SEEDS; i++) {
    const seed = i * 104729 + 1;
    it(`seed ${seed}: produces exactly 20 valid, unambiguous questions matching the configured rule sequence`, () => {
      const questions = generateQuestionSequence(seed);
      expect(questions).toHaveLength(20);

      for (let j = 0; j < questions.length; j++) {
        const q = questions[j];
        expect(q.questionNumber).toBe(j + 1);
        expect(q.activeRule).toBe(DEFAULT_RULE_SEQUENCE[j].rule);
        const result = validateQuestion(q);
        expect(result.valid, result.errors.join("; ")).toBe(true);
      }

      const result = validateSequence(questions);
      expect(result.valid, result.errors.join("; ")).toBe(true);
    });
  }

  it("question 1 is the initial trial with no previous rule", () => {
    const [q1] = generateQuestionSequence(42);
    expect(q1.trialType).toBe("initial");
    expect(q1.previousRule).toBeNull();
    expect(q1.previousRuleOptionIndex).toBeNull();
    expect(q1.isConflictTrial).toBe(false);
  });

  it("classifies trial types exactly per the spec section 7 table (10 switch, 9 maintenance, 1 initial)", () => {
    const questions = generateQuestionSequence(99);
    const switchCount = questions.filter((q) => q.trialType === "switch").length;
    const maintenanceCount = questions.filter((q) => q.trialType === "maintenance").length;
    const initialCount = questions.filter((q) => q.trialType === "initial").length;
    expect(switchCount).toBe(10);
    expect(maintenanceCount).toBe(9);
    expect(initialCount).toBe(1);
  });

  it("maintenance trials are never conflict trials", () => {
    for (let seed = 1; seed <= 50; seed++) {
      const questions = generateQuestionSequence(seed * 7919);
      for (const q of questions) {
        if (q.trialType === "maintenance" || q.trialType === "initial") {
          expect(q.isConflictTrial).toBe(false);
        }
      }
    }
  });

  it("hits exactly the configured 5 conflict / 5 non-conflict switch trial split, deterministically by question number", () => {
    for (let seed = 1; seed <= 50; seed++) {
      const questions = generateQuestionSequence(seed * 7919);
      const switchTrials = questions.filter((q) => q.trialType === "switch");
      const conflictNumbers = switchTrials.filter((q) => q.isConflictTrial).map((q) => q.questionNumber).sort((a, b) => a - b);
      const nonConflictNumbers = switchTrials.filter((q) => !q.isConflictTrial).map((q) => q.questionNumber).sort((a, b) => a - b);
      expect(conflictNumbers).toEqual([...DEFAULT_CONFLICT_SWITCH_QUESTION_NUMBERS].sort((a, b) => a - b));
      expect(nonConflictNumbers).toHaveLength(5);
    }
  });

  it("previousRuleOptionIndex, when present, actually matches the previous rule's correct answer on the shown options", () => {
    for (let seed = 1; seed <= 50; seed++) {
      const questions = generateQuestionSequence(seed * 7919);
      for (const q of questions) {
        if (q.previousRule) {
          expect(getCorrectAnswer(q.target, q.options, q.previousRule)).toBe(q.previousRuleOptionIndex);
        }
      }
    }
  });
});

describe("generateFullQuestionSet", () => {
  it("returns a seed alongside a fully validated 20-question sequence", () => {
    const { seed, questions } = generateFullQuestionSet();
    expect(typeof seed).toBe("number");
    expect(questions).toHaveLength(20);
    expect(validateSequence(questions).valid).toBe(true);
  });

  it("is reproducible: the same seed regenerates an identical sequence", () => {
    const { seed, questions } = generateFullQuestionSet(12345);
    const replay = generateQuestionSequence(seed);
    expect(replay).toEqual(questions);
  });
});

describe("buildPracticeQuestion", () => {
  it("uses the spec section 4 worked example (large red square) and demonstrates a different correct answer by rule", () => {
    const colourQ = buildPracticeQuestion("colour");
    const shapeQ = buildPracticeQuestion("shape");
    const sizeQ = buildPracticeQuestion("size");

    expect(colourQ.target).toEqual({ colour: 0, shape: 1, size: 1 });
    expect(colourQ.options[colourQ.correctOptionIndex]).toEqual({ colour: 0, shape: 0, size: 0 });
    expect(shapeQ.options[shapeQ.correctOptionIndex]).toEqual({ colour: 1, shape: 1, size: 1 });
    expect(sizeQ.options[sizeQ.correctOptionIndex]).toEqual({ colour: 1, shape: 1, size: 1 });
  });

  it("covers every practice rule in PRACTICE_RULE_ORDER without crashing", () => {
    for (const rule of PRACTICE_RULE_ORDER) {
      const q = buildPracticeQuestion(rule);
      expect(validateQuestion(q).valid).toBe(true);
    }
  });
});
