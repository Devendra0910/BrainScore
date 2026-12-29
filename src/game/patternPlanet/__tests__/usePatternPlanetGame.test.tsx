// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { usePatternPlanetGame } from "../usePatternPlanetGame";
import { DEFAULT_PATTERN_PLANET_CONFIG } from "../config";
import type { DeviceInfo } from "../usePatternPlanetGame";

const DEVICE: DeviceInfo = { deviceType: "desktop", viewportWidthPx: 1200, viewportHeightPx: 800 };

function setup(configOverrides = {}, onComplete?: (a: unknown) => void) {
  const config = { ...DEFAULT_PATTERN_PLANET_CONFIG, ...configOverrides };
  return renderHook(() =>
    usePatternPlanetGame({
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

describe("usePatternPlanetGame — level progression", () => {
  it("advances exactly one level per correct answer, finalising after the last level", () => {
    const config = { totalLevels: 2 };
    const { result } = setup(config);

    act(() => result.current.beginPractice());
    act(() => result.current.selectAnswer(result.current.practiceQuestion!.correctOptionIndex));

    expect(result.current.phase).toBe("playing");
    expect(result.current.levelIndex).toBe(0);

    act(() => result.current.selectAnswer(result.current.currentQuestion!.correctOptionIndex));
    expect(result.current.levelIndex).toBe(1);
    expect(result.current.phase).toBe("playing");

    act(() => result.current.selectAnswer(result.current.currentQuestion!.correctOptionIndex));
    expect(result.current.phase).toBe("results");
    expect(result.current.finalAttempt?.terminationReason).toBe("completed_all_levels");
    expect(result.current.finalAttempt?.levelsCompleted).toBe(2);
    expect(result.current.finalAttempt?.finalScore).toBe(20);
  });
});

describe("usePatternPlanetGame — lives", () => {
  it("deducts a life on the first wrong answer and offers a different retry question at the same level", () => {
    const { result } = setup();
    act(() => result.current.beginPractice());
    act(() => result.current.selectAnswer(result.current.practiceQuestion!.correctOptionIndex));

    const firstQuestionId = result.current.currentQuestion!.id;
    const wrong = wrongIndexFor(result.current.currentQuestion!.correctOptionIndex);
    act(() => result.current.selectAnswer(wrong));

    expect(result.current.livesRemaining).toBe(1);
    expect(result.current.levelIndex).toBe(0); // did not advance
    expect(result.current.currentQuestion!.id).not.toBe(firstQuestionId);
    expect(result.current.currentQuestion!.isRetry).toBe(true);
    expect(result.current.phase).toBe("playing"); // game continues
  });

  it("ends the assessment immediately on the second wrong answer, anywhere in the attempt", () => {
    const onComplete = vi.fn();
    const { result } = setup({}, onComplete);
    act(() => result.current.beginPractice());
    act(() => result.current.selectAnswer(result.current.practiceQuestion!.correctOptionIndex));

    const wrong1 = wrongIndexFor(result.current.currentQuestion!.correctOptionIndex);
    act(() => result.current.selectAnswer(wrong1));
    expect(result.current.livesRemaining).toBe(1);

    const wrong2 = wrongIndexFor(result.current.currentQuestion!.correctOptionIndex);
    act(() => result.current.selectAnswer(wrong2));

    expect(result.current.livesRemaining).toBe(0);
    expect(result.current.phase).toBe("results");
    expect(result.current.finalAttempt?.terminationReason).toBe("out_of_lives");
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});

describe("usePatternPlanetGame — timer", () => {
  it("ends the assessment with terminationReason 'timeout' when the clock runs out, never resetting between levels", () => {
    const { result } = setup({ totalDurationSec: 5 });
    act(() => result.current.beginPractice());
    act(() => result.current.selectAnswer(result.current.practiceQuestion!.correctOptionIndex));

    // Complete one level correctly partway through, confirming the clock keeps running.
    act(() => result.current.selectAnswer(result.current.currentQuestion!.correctOptionIndex));
    expect(result.current.levelIndex).toBe(1);

    act(() => vi.advanceTimersByTime(5_500));

    expect(result.current.phase).toBe("results");
    expect(result.current.finalAttempt?.terminationReason).toBe("timeout");
    expect(result.current.finalAttempt?.levelsCompleted).toBe(1);
  });

  it("stops accepting answers immediately once time has run out", () => {
    const { result } = setup({ totalDurationSec: 5 });
    act(() => result.current.beginPractice());
    act(() => result.current.selectAnswer(result.current.practiceQuestion!.correctOptionIndex));
    act(() => vi.advanceTimersByTime(5_500));

    expect(result.current.phase).toBe("results");
    const attemptBefore = result.current.finalAttempt;

    act(() => result.current.selectAnswer(result.current.currentQuestion?.correctOptionIndex ?? 0));

    expect(result.current.finalAttempt).toBe(attemptBefore);
  });
});

describe("usePatternPlanetGame — reset", () => {
  it("resets to a fresh attempt on resetForNewAttempt", () => {
    const { result } = setup({ totalLevels: 1 });
    act(() => result.current.beginPractice());
    act(() => result.current.selectAnswer(result.current.practiceQuestion!.correctOptionIndex));
    act(() => result.current.selectAnswer(result.current.currentQuestion!.correctOptionIndex));

    expect(result.current.phase).toBe("results");

    act(() => result.current.resetForNewAttempt());

    expect(result.current.phase).toBe("start");
    expect(result.current.levelIndex).toBe(0);
    expect(result.current.livesRemaining).toBe(DEFAULT_PATTERN_PLANET_CONFIG.startingLives);
    expect(result.current.finalAttempt).toBeNull();
  });
});
