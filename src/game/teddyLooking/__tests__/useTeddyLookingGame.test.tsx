// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useTeddyLookingGame } from "../useTeddyLookingGame";
import { DEFAULT_TEDDY_LOOKING_CONFIG } from "../config";
import type { DeviceInfo } from "../useTeddyLookingGame";

const DEVICE: DeviceInfo = { deviceType: "desktop", viewportWidthPx: 1200, viewportHeightPx: 800 };

function setup(configOverrides = {}, onComplete?: (a: unknown) => void) {
  const config = { ...DEFAULT_TEDDY_LOOKING_CONFIG, ...configOverrides };
  return renderHook(() =>
    useTeddyLookingGame({
      participantId: "p1",
      ageMonths: 48,
      config,
      device: DEVICE,
      onComplete: onComplete as never,
    }),
  );
}

function wrongToyFor(correctToyId: string, toys: { toyId: string }[]): string {
  return toys.find((t) => t.toyId !== correctToyId)!.toyId;
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("useTeddyLookingGame — level progression", () => {
  it("advances exactly one level per answer regardless of correctness, finalising after the last level", () => {
    const { result } = setup({ totalLevels: 2 });

    act(() => result.current.beginPractice());
    act(() => result.current.selectToy(result.current.practiceQuestion!.targetToyId));

    expect(result.current.phase).toBe("playing");
    expect(result.current.levelIndex).toBe(0);

    const q1 = result.current.currentQuestion!;
    const wrong1 = wrongToyFor(q1.targetToyId, q1.toys);
    act(() => result.current.selectToy(wrong1)); // wrong answer still advances
    expect(result.current.levelIndex).toBe(1);
    expect(result.current.phase).toBe("playing");

    const q2 = result.current.currentQuestion!;
    act(() => result.current.selectToy(q2.targetToyId)); // correct answer
    expect(result.current.phase).toBe("results");
    expect(result.current.finalAttempt?.completionStatus).toBe("completed_all_levels");
    expect(result.current.finalAttempt?.correctAnswers).toBe(1);
    expect(result.current.finalAttempt?.incorrectAnswers).toBe(1);
    expect(result.current.finalAttempt?.finalScore).toBe(10);
  });

  it("never eliminates the player — ten wrong answers in a row still complete the assessment", () => {
    const { result } = setup({ totalLevels: 10 });
    act(() => result.current.beginPractice());
    act(() => result.current.selectToy(result.current.practiceQuestion!.targetToyId));

    for (let i = 0; i < 10; i++) {
      const q = result.current.currentQuestion!;
      const wrong = wrongToyFor(q.targetToyId, q.toys);
      act(() => result.current.selectToy(wrong));
    }

    expect(result.current.phase).toBe("results");
    expect(result.current.finalAttempt?.completionStatus).toBe("completed_all_levels");
    expect(result.current.finalAttempt?.correctAnswers).toBe(0);
    expect(result.current.finalAttempt?.incorrectAnswers).toBe(10);
    expect(result.current.finalAttempt?.finalScore).toBe(0);
    expect(result.current.finalAttempt?.responseAccuracy).toBe(0);
  });
});

describe("useTeddyLookingGame — timer", () => {
  it("ends the assessment with completionStatus 'timeout' when the clock runs out, never resetting between levels", () => {
    const { result } = setup({ totalDurationSec: 5, totalLevels: 10 });
    act(() => result.current.beginPractice());
    act(() => result.current.selectToy(result.current.practiceQuestion!.targetToyId));

    const q1 = result.current.currentQuestion!;
    act(() => result.current.selectToy(q1.targetToyId));
    expect(result.current.levelIndex).toBe(1);

    act(() => vi.advanceTimersByTime(5_500));

    expect(result.current.phase).toBe("results");
    expect(result.current.finalAttempt?.completionStatus).toBe("timeout");
  });

  it("records the in-flight question as unanswered (not incorrect) when time runs out mid-question", () => {
    const { result } = setup({ totalDurationSec: 5, totalLevels: 10 });
    act(() => result.current.beginPractice());
    act(() => result.current.selectToy(result.current.practiceQuestion!.targetToyId));

    act(() => vi.advanceTimersByTime(5_500));

    expect(result.current.phase).toBe("results");
    const attempt = result.current.finalAttempt!;
    expect(attempt.unansweredQuestions).toBe(1);
    expect(attempt.correctAnswers).toBe(0);
    expect(attempt.incorrectAnswers).toBe(0);
    const unanswered = attempt.questions.find((q) => q.selectedToyId === null);
    expect(unanswered?.wasCorrect).toBeNull();
  });

  it("stops accepting answers immediately once time has run out", () => {
    const { result } = setup({ totalDurationSec: 5 });
    act(() => result.current.beginPractice());
    act(() => result.current.selectToy(result.current.practiceQuestion!.targetToyId));
    act(() => vi.advanceTimersByTime(5_500));

    expect(result.current.phase).toBe("results");
    const attemptBefore = result.current.finalAttempt;

    act(() => result.current.selectToy("toy_001"));

    expect(result.current.finalAttempt).toBe(attemptBefore);
  });
});

describe("useTeddyLookingGame — scoring independence from attempted count", () => {
  it("matches the spec's worked example: 7 correct then time runs out = score 70, 100% accuracy", () => {
    const { result } = setup({ totalDurationSec: 5, totalLevels: 10 });
    act(() => result.current.beginPractice());
    act(() => result.current.selectToy(result.current.practiceQuestion!.targetToyId));

    for (let i = 0; i < 7; i++) {
      const q = result.current.currentQuestion!;
      act(() => result.current.selectToy(q.targetToyId));
    }
    expect(result.current.levelIndex).toBe(7);

    act(() => vi.advanceTimersByTime(5_500));

    expect(result.current.finalAttempt?.finalScore).toBe(70);
    expect(result.current.finalAttempt?.questionsAttempted).toBe(7);
    expect(result.current.finalAttempt?.responseAccuracy).toBeCloseTo(100);
  });
});

describe("useTeddyLookingGame — reset", () => {
  it("resets to a fresh attempt on resetForNewAttempt", () => {
    const { result } = setup({ totalLevels: 1 });
    act(() => result.current.beginPractice());
    act(() => result.current.selectToy(result.current.practiceQuestion!.targetToyId));
    act(() => result.current.selectToy(result.current.currentQuestion!.targetToyId));

    expect(result.current.phase).toBe("results");

    act(() => result.current.resetForNewAttempt());

    expect(result.current.phase).toBe("start");
    expect(result.current.levelIndex).toBe(0);
    expect(result.current.finalAttempt).toBeNull();
  });
});
