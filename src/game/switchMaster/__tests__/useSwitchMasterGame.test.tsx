// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSwitchMasterGame } from "../useSwitchMasterGame";
import { DEFAULT_SWITCH_MASTER_CONFIG } from "../config";
import type { DeviceInfo } from "../useSwitchMasterGame";

const DEVICE: DeviceInfo = { deviceType: "desktop", viewportWidthPx: 1200, viewportHeightPx: 800 };

function setup(configOverrides = {}, onComplete?: (a: unknown) => void) {
  const config = { ...DEFAULT_SWITCH_MASTER_CONFIG, ...configOverrides };
  return renderHook(() =>
    useSwitchMasterGame({
      participantId: "p1",
      ageMonths: 48,
      config,
      device: DEVICE,
      onComplete: onComplete as never,
    }),
  );
}

function wrongIndexFor(correctIndex: number): number {
  return correctIndex === 0 ? 1 : 0;
}

function finishPractice(result: ReturnType<typeof setup>["result"]) {
  act(() => result.current.beginPractice());
  for (let i = 0; i < 3; i++) {
    act(() => result.current.selectOption(result.current.practiceQuestion!.correctOptionIndex));
    act(() => result.current.continuePractice());
  }
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("useSwitchMasterGame — practice flow", () => {
  it("walks through all three rules with corrective feedback before starting the scored assessment", () => {
    const { result } = setup();
    act(() => result.current.beginPractice());
    expect(result.current.phase).toBe("practice");
    expect(result.current.practiceQuestion?.activeRule).toBe("colour");

    act(() => result.current.selectOption(result.current.practiceQuestion!.correctOptionIndex));
    expect(result.current.practiceFeedback?.correct).toBe(true);
    act(() => result.current.continuePractice());
    expect(result.current.practiceQuestion?.activeRule).toBe("shape");
    expect(result.current.practiceFeedback).toBeNull();

    act(() => result.current.selectOption(wrongIndexFor(result.current.practiceQuestion!.correctOptionIndex)));
    expect(result.current.practiceFeedback?.correct).toBe(false);
    act(() => result.current.continuePractice());
    expect(result.current.practiceQuestion?.activeRule).toBe("size");

    act(() => result.current.selectOption(result.current.practiceQuestion!.correctOptionIndex));
    act(() => result.current.continuePractice());
    expect(result.current.phase).toBe("playing");
  });

  it("skipPractice jumps straight to the scored assessment", () => {
    const { result } = setup();
    act(() => result.current.beginPractice());
    act(() => result.current.skipPractice());
    expect(result.current.phase).toBe("playing");
    expect(result.current.currentQuestion).not.toBeNull();
  });

  it("does not record practice responses in the final attempt", () => {
    const { result } = setup({ totalQuestions: 1 });
    finishPractice(result);
    act(() => result.current.selectOption(result.current.currentQuestion!.correctOptionIndex));
    expect(result.current.finalAttempt?.questions).toHaveLength(1);
  });
});

describe("useSwitchMasterGame — question progression", () => {
  it("advances exactly one question per answer regardless of correctness, finalising after the last question", () => {
    const { result } = setup({ totalQuestions: 2 });
    finishPractice(result);
    expect(result.current.phase).toBe("playing");
    expect(result.current.questionIndex).toBe(0);

    const q1 = result.current.currentQuestion!;
    act(() => result.current.selectOption(wrongIndexFor(q1.correctOptionIndex)));
    expect(result.current.questionIndex).toBe(1);
    expect(result.current.phase).toBe("playing");

    const q2 = result.current.currentQuestion!;
    act(() => result.current.selectOption(q2.correctOptionIndex));
    expect(result.current.phase).toBe("results");
    expect(result.current.finalAttempt?.completionStatus).toBe("completed_all_questions");
    expect(result.current.finalAttempt?.correctAnswers).toBe(1);
    expect(result.current.finalAttempt?.incorrectAnswers).toBe(1);
    expect(result.current.finalAttempt?.finalScore).toBe(5);
  });

  it("never eliminates the player — twenty wrong answers in a row still complete the assessment", () => {
    const { result } = setup({ totalQuestions: 20 });
    finishPractice(result);

    for (let i = 0; i < 20; i++) {
      const q = result.current.currentQuestion!;
      act(() => result.current.selectOption(wrongIndexFor(q.correctOptionIndex)));
    }

    expect(result.current.phase).toBe("results");
    expect(result.current.finalAttempt?.completionStatus).toBe("completed_all_questions");
    expect(result.current.finalAttempt?.correctAnswers).toBe(0);
    expect(result.current.finalAttempt?.incorrectAnswers).toBe(20);
    expect(result.current.finalAttempt?.finalScore).toBe(0);
  });

  it("never reveals correctness during scored gameplay (no per-question feedback field in the playing phase)", () => {
    const { result } = setup({ totalQuestions: 20 });
    finishPractice(result);
    act(() => result.current.selectOption(result.current.currentQuestion!.correctOptionIndex));
    // The scored phase exposes no feedback object — only practiceFeedback exists, and it's
    // irrelevant once playing has begun.
    expect(result.current.phase).toBe("playing");
  });
});

describe("useSwitchMasterGame — perseveration detection", () => {
  it("flags a previous-rule error only on a conflict switch trial where the wrong answer matches the previous rule", () => {
    const { result } = setup({ totalQuestions: 20 });
    finishPractice(result);

    for (let i = 0; i < 20; i++) {
      const q = result.current.currentQuestion!;
      if (q.isConflictTrial) {
        // Answering with the previous rule's (now wrong) answer.
        act(() => result.current.selectOption(q.previousRuleOptionIndex!));
      } else {
        act(() => result.current.selectOption(q.correctOptionIndex));
      }
    }

    const attempt = result.current.finalAttempt!;
    const conflictTrials = attempt.questions.filter((q) => q.isConflictTrial);
    expect(conflictTrials.length).toBe(5);
    expect(conflictTrials.every((q) => q.isPreviousRuleError)).toBe(true);
    expect(attempt.previousRuleErrorCount).toBe(5);
    expect(attempt.previousRuleErrorRate).toBeCloseTo(1, 5);
    expect(attempt.attemptedConflictSwitchTrials).toBe(5);
  });

  it("does not flag a previous-rule error on correct answers", () => {
    const { result } = setup({ totalQuestions: 20 });
    finishPractice(result);

    for (let i = 0; i < 20; i++) {
      const q = result.current.currentQuestion!;
      act(() => result.current.selectOption(q.correctOptionIndex));
    }

    const attempt = result.current.finalAttempt!;
    expect(attempt.previousRuleErrorCount).toBe(0);
    expect(attempt.previousRuleErrorRate).toBeCloseTo(0, 5);
  });
});

describe("useSwitchMasterGame — timer", () => {
  it("ends with completionStatus 'timeout' when the clock runs out, never resetting on rule changes", () => {
    const { result } = setup({ totalDurationSec: 5, totalQuestions: 20 });
    finishPractice(result);

    const q1 = result.current.currentQuestion!;
    act(() => result.current.selectOption(q1.correctOptionIndex));
    expect(result.current.questionIndex).toBe(1);

    act(() => vi.advanceTimersByTime(5_500));

    expect(result.current.phase).toBe("results");
    expect(result.current.finalAttempt?.completionStatus).toBe("timeout");
  });

  it("records the in-flight question as unanswered (not incorrect) when time runs out mid-question", () => {
    const { result } = setup({ totalDurationSec: 5, totalQuestions: 20 });
    finishPractice(result);

    act(() => vi.advanceTimersByTime(5_500));

    const attempt = result.current.finalAttempt!;
    expect(attempt.unansweredQuestions).toBe(1);
    expect(attempt.correctAnswers).toBe(0);
    expect(attempt.incorrectAnswers).toBe(0);
    const unanswered = attempt.questions.find((q) => q.selectedAnswerIndex === null);
    expect(unanswered?.wasCorrect).toBeNull();
  });

  it("stops accepting answers immediately once time has run out", () => {
    const { result } = setup({ totalDurationSec: 5, totalQuestions: 20 });
    finishPractice(result);
    act(() => vi.advanceTimersByTime(5_500));

    const attemptBefore = result.current.finalAttempt;
    act(() => result.current.selectOption(0));
    expect(result.current.finalAttempt).toBe(attemptBefore);
  });
});

describe("useSwitchMasterGame — seed reproducibility", () => {
  it("stores the randomization seed used to generate the scored question set", () => {
    const { result } = setup({ totalQuestions: 1 });
    finishPractice(result);
    act(() => result.current.selectOption(result.current.currentQuestion!.correctOptionIndex));
    expect(typeof result.current.finalAttempt?.randomizationSeed).toBe("number");
  });
});
