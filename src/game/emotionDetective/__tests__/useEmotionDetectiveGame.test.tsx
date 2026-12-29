// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useEmotionDetectiveGame } from "../useEmotionDetectiveGame";
import { DEFAULT_EMOTION_DETECTIVE_CONFIG } from "../config";
import type { DeviceInfo } from "../useEmotionDetectiveGame";

const DEVICE: DeviceInfo = { deviceType: "desktop", viewportWidthPx: 1200, viewportHeightPx: 800 };

function setup(configOverrides = {}, onComplete?: (a: unknown) => void) {
  const config = { ...DEFAULT_EMOTION_DETECTIVE_CONFIG, ...configOverrides };
  return renderHook(() =>
    useEmotionDetectiveGame({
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

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("useEmotionDetectiveGame — level progression", () => {
  it("advances exactly one level per answer regardless of correctness, finalising after the last level", () => {
    const { result } = setup({ totalLevels: 2 });

    act(() => result.current.beginPractice());
    act(() => result.current.selectOption(result.current.practiceQuestion!.correctOptionIndex));

    expect(result.current.phase).toBe("playing");
    expect(result.current.levelIndex).toBe(0);

    const q1 = result.current.currentQuestion!;
    const wrong1 = wrongIndexFor(q1.correctOptionIndex);
    act(() => result.current.selectOption(wrong1));
    expect(result.current.levelIndex).toBe(1);
    expect(result.current.phase).toBe("playing");

    const q2 = result.current.currentQuestion!;
    act(() => result.current.selectOption(q2.correctOptionIndex));
    expect(result.current.phase).toBe("results");
    expect(result.current.finalAttempt?.completionStatus).toBe("completed_all_levels");
    expect(result.current.finalAttempt?.correctAnswers).toBe(1);
    expect(result.current.finalAttempt?.incorrectAnswers).toBe(1);
    expect(result.current.finalAttempt?.finalScore).toBe(10);
  });

  it("never eliminates the player — ten wrong answers in a row still complete the assessment", () => {
    const { result } = setup({ totalLevels: 10 });
    act(() => result.current.beginPractice());
    act(() => result.current.selectOption(result.current.practiceQuestion!.correctOptionIndex));

    for (let i = 0; i < 10; i++) {
      const q = result.current.currentQuestion!;
      const wrong = wrongIndexFor(q.correctOptionIndex);
      act(() => result.current.selectOption(wrong));
    }

    expect(result.current.phase).toBe("results");
    expect(result.current.finalAttempt?.completionStatus).toBe("completed_all_levels");
    expect(result.current.finalAttempt?.correctAnswers).toBe(0);
    expect(result.current.finalAttempt?.incorrectAnswers).toBe(10);
    expect(result.current.finalAttempt?.finalScore).toBe(0);
  });
});

describe("useEmotionDetectiveGame — subdomain scoring", () => {
  it("computes recognition/discrimination/understanding scores from a full 10-level run", () => {
    const { result } = setup({ totalLevels: 10 });
    act(() => result.current.beginPractice());
    act(() => result.current.selectOption(result.current.practiceQuestion!.correctOptionIndex));

    for (let i = 0; i < 10; i++) {
      const q = result.current.currentQuestion!;
      act(() => result.current.selectOption(q.correctOptionIndex)); // always correct
    }

    const attempt = result.current.finalAttempt!;
    expect(attempt.recognitionScore.scorePercent).toBeCloseTo(100);
    expect(attempt.discriminationScore.scorePercent).toBeCloseTo(100);
    expect(attempt.understandingScore.scorePercent).toBeCloseTo(100);
    expect(attempt.finalScore).toBe(100);
  });
});

describe("useEmotionDetectiveGame — timer", () => {
  it("ends the assessment with completionStatus 'timeout' when the clock runs out, never resetting between levels", () => {
    const { result } = setup({ totalDurationSec: 5, totalLevels: 10 });
    act(() => result.current.beginPractice());
    act(() => result.current.selectOption(result.current.practiceQuestion!.correctOptionIndex));

    const q1 = result.current.currentQuestion!;
    act(() => result.current.selectOption(q1.correctOptionIndex));
    expect(result.current.levelIndex).toBe(1);

    act(() => vi.advanceTimersByTime(5_500));

    expect(result.current.phase).toBe("results");
    expect(result.current.finalAttempt?.completionStatus).toBe("timeout");
  });

  it("records the in-flight question as unanswered (not incorrect) when time runs out mid-question", () => {
    const { result } = setup({ totalDurationSec: 5, totalLevels: 10 });
    act(() => result.current.beginPractice());
    act(() => result.current.selectOption(result.current.practiceQuestion!.correctOptionIndex));

    act(() => vi.advanceTimersByTime(5_500));

    const attempt = result.current.finalAttempt!;
    expect(attempt.unansweredQuestions).toBe(1);
    expect(attempt.correctAnswers).toBe(0);
    expect(attempt.incorrectAnswers).toBe(0);
    const unanswered = attempt.questions.find((q) => q.selectedAnswerIndex === null);
    expect(unanswered?.wasCorrect).toBeNull();
  });

  it("stops accepting answers immediately once time has run out", () => {
    const { result } = setup({ totalDurationSec: 5 });
    act(() => result.current.beginPractice());
    act(() => result.current.selectOption(result.current.practiceQuestion!.correctOptionIndex));
    act(() => vi.advanceTimersByTime(5_500));

    const attemptBefore = result.current.finalAttempt;
    act(() => result.current.selectOption(0));
    expect(result.current.finalAttempt).toBe(attemptBefore);
  });
});

describe("useEmotionDetectiveGame — instruction audio duration", () => {
  it("records instruction audio duration separately from response time", () => {
    const { result } = setup({ totalLevels: 1 });
    act(() => result.current.beginPractice());
    act(() => result.current.selectOption(result.current.practiceQuestion!.correctOptionIndex));

    act(() => result.current.recordInstructionAudioDuration(1200));
    const q = result.current.currentQuestion!;
    act(() => result.current.selectOption(q.correctOptionIndex));

    const recorded = result.current.finalAttempt!.questions[0];
    expect(recorded.instructionAudioDurationMs).toBe(1200);
  });
});

describe("useEmotionDetectiveGame — reset", () => {
  it("resets to a fresh attempt on resetForNewAttempt", () => {
    const { result } = setup({ totalLevels: 1 });
    act(() => result.current.beginPractice());
    act(() => result.current.selectOption(result.current.practiceQuestion!.correctOptionIndex));
    act(() => result.current.selectOption(result.current.currentQuestion!.correctOptionIndex));

    expect(result.current.phase).toBe("results");

    act(() => result.current.resetForNewAttempt());

    expect(result.current.phase).toBe("start");
    expect(result.current.levelIndex).toBe(0);
    expect(result.current.finalAttempt).toBeNull();
  });
});
