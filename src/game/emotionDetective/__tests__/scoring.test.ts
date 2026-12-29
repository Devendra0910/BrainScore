import { describe, expect, it } from "vitest";
import { computeAccuracy, computeFinalScore, computeSubdomainScore } from "../scoring";
import type { QuestionAttemptData } from "../types";

function makeQuestion(overrides: Partial<QuestionAttemptData>): QuestionAttemptData {
  return {
    questionId: "q",
    level: 1,
    subdomain: "recognition",
    targetEmotion: "happiness",
    distractorEmotions: ["sadness"],
    characterIds: ["char-1", "char-2"],
    expressionIntensity: "strong",
    scenarioId: null,
    generationSeed: 1,
    answerOptionOrder: [0, 1],
    correctAnswerIndex: 0,
    selectedAnswerIndex: 0,
    wasCorrect: true,
    questionDisplayedAt: new Date().toISOString(),
    instructionAudioDurationMs: 0,
    answeredAt: new Date().toISOString(),
    responseTimeMs: 1000,
    ...overrides,
  };
}

describe("scoring", () => {
  it("computeFinalScore multiplies correct answers by points per level", () => {
    expect(computeFinalScore({ correctAnswers: 10 })).toBe(100);
    expect(computeFinalScore({ correctAnswers: 7 })).toBe(70);
    expect(computeFinalScore({ correctAnswers: 0 })).toBe(0);
  });

  it("computeAccuracy returns null when nothing was attempted", () => {
    expect(computeAccuracy({ correctAnswers: 0, questionsAttempted: 0 })).toBeNull();
  });

  it("computeAccuracy computes percentage correctly", () => {
    expect(computeAccuracy({ correctAnswers: 7, questionsAttempted: 7 })).toBeCloseTo(100);
    expect(computeAccuracy({ correctAnswers: 5, questionsAttempted: 10 })).toBeCloseTo(50);
  });

  it("computeSubdomainScore divides by the fixed subdomain size, not attempted count", () => {
    const questions = [
      makeQuestion({ level: 1, subdomain: "recognition", wasCorrect: true }),
      makeQuestion({ level: 2, subdomain: "recognition", wasCorrect: true }),
      makeQuestion({ level: 3, subdomain: "recognition", wasCorrect: false, selectedAnswerIndex: 1 }),
    ];
    // Only 3 of 5 recognition questions were ever attempted (timeout after level 3),
    // but the formula still divides by the full subdomain size of 5.
    const score = computeSubdomainScore(questions, "recognition");
    expect(score.attempted).toBe(3);
    expect(score.correct).toBe(2);
    expect(score.scorePercent).toBeCloseTo((2 / 5) * 100);
  });

  it("computeSubdomainScore for discrimination (levels 6-8, denominator 3) and understanding (levels 9-10, denominator 2)", () => {
    const questions = [
      makeQuestion({ level: 6, subdomain: "discrimination", wasCorrect: true }),
      makeQuestion({ level: 7, subdomain: "discrimination", wasCorrect: true }),
      makeQuestion({ level: 8, subdomain: "discrimination", wasCorrect: true }),
      makeQuestion({ level: 9, subdomain: "understanding", wasCorrect: true }),
      makeQuestion({ level: 10, subdomain: "understanding", wasCorrect: false, selectedAnswerIndex: 1 }),
    ];
    const discrimination = computeSubdomainScore(questions, "discrimination");
    expect(discrimination.scorePercent).toBeCloseTo(100);
    const understanding = computeSubdomainScore(questions, "understanding");
    expect(understanding.scorePercent).toBeCloseTo(50);
  });

  it("an unanswered question counts toward neither correct nor attempted", () => {
    const questions = [
      makeQuestion({ level: 1, subdomain: "recognition", wasCorrect: null, selectedAnswerIndex: null, responseTimeMs: null }),
    ];
    const score = computeSubdomainScore(questions, "recognition");
    expect(score.attempted).toBe(0);
    expect(score.correct).toBe(0);
    expect(score.scorePercent).toBe(0);
  });
});
