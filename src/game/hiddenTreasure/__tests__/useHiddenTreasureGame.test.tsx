// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useHiddenTreasureGame } from "../useHiddenTreasureGame";
import { DEFAULT_HIDDEN_TREASURE_CONFIG } from "../config";
import type { DeviceInfo } from "../useHiddenTreasureGame";

const DEVICE: DeviceInfo = { deviceType: "desktop", viewportWidthPx: 1200, viewportHeightPx: 800 };

function setup(configOverrides = {}, onComplete?: (a: unknown) => void) {
  const config = { ...DEFAULT_HIDDEN_TREASURE_CONFIG, ...configOverrides };
  return renderHook(() =>
    useHiddenTreasureGame({ participantId: "p1", ageMonths: 48, config, device: DEVICE, onComplete: onComplete as never }),
  );
}

function wrongSlotFor(plan: { chestIds: string[]; finalTreasureSlot: number }): number {
  return plan.finalTreasureSlot === 0 ? 1 : 0;
}

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

function playOutLevel(result: ReturnType<typeof setup>["result"], revealMs: number, choose: "correct" | "wrong") {
  act(() => vi.advanceTimersByTime(revealMs + 100));
  expect(result.current.levelPhase).toBe("movement");
  act(() => vi.advanceTimersByTime(6000));
  expect(result.current.levelPhase).toBe("response");
  const plan = result.current.currentPlan!;
  const slot = choose === "correct" ? plan.finalTreasureSlot : wrongSlotFor(plan);
  act(() => result.current.selectChest(slot));
}

describe("useHiddenTreasureGame — practice", () => {
  it("gives correct feedback and allows retrying practice", () => {
    const { result } = setup();
    act(() => result.current.beginPractice());
    playOutLevel(result, 3000, "correct");
    expect(result.current.practiceFeedback?.correct).toBe(true);

    act(() => result.current.retryPractice());
    expect(result.current.practiceFeedback).toBeNull();
    expect(result.current.levelPhase).toBe("reveal");
    playOutLevel(result, 3000, "wrong");
    expect(result.current.practiceFeedback?.correct).toBe(false);
  });

  it("practice responses never populate the final attempt", () => {
    const { result } = setup();
    act(() => result.current.beginPractice());
    playOutLevel(result, 3000, "correct");
    expect(result.current.finalAttempt).toBeNull();
    expect(result.current.phase).toBe("practice");
  });

  it("skipPractice jumps straight into scored gameplay", () => {
    const { result } = setup();
    act(() => result.current.beginPractice());
    act(() => result.current.skipPractice());
    expect(result.current.phase).toBe("playing");
    expect(result.current.levelPhase).toBe("reveal");
  });
});

describe("useHiddenTreasureGame — scored progression", () => {
  it("advances exactly one level per answer regardless of correctness, reaching results after 10", () => {
    const onComplete = vi.fn();
    const { result } = setup({}, onComplete);
    act(() => result.current.skipPractice());

    for (let i = 0; i < 10; i++) {
      playOutLevel(result, 1600, i % 2 === 0 ? "correct" : "wrong");
    }

    expect(result.current.phase).toBe("results");
    const attempt = result.current.finalAttempt!;
    expect(attempt.completionStatus).toBe("completed_all_levels");
    expect(attempt.correctAnswers).toBe(5);
    expect(attempt.incorrectAnswers).toBe(5);
    expect(attempt.finalScore).toBe(50);
    expect(attempt.levels).toHaveLength(10);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("prevents a second, immediate selection from registering as another answer", () => {
    const { result } = setup();
    act(() => result.current.skipPractice());
    act(() => vi.advanceTimersByTime(1700));
    act(() => vi.advanceTimersByTime(6000));
    const plan = result.current.currentPlan!;
    act(() => {
      result.current.selectChest(plan.finalTreasureSlot);
      // Fired in the same tick, before the next level's reveal phase ends —
      // must be ignored, not scored against the new level.
      result.current.selectChest(plan.finalTreasureSlot);
    });
    expect(result.current.levelIndex).toBe(1);
    expect(result.current.finalAttempt).toBeNull();
  });

  it("ignores chest taps during reveal and during movement", () => {
    const { result } = setup();
    act(() => result.current.skipPractice());
    expect(result.current.levelPhase).toBe("reveal");
    act(() => result.current.selectChest(0));
    expect(result.current.levelIndex).toBe(0);

    act(() => vi.advanceTimersByTime(1700));
    expect(result.current.levelPhase).toBe("movement");
    act(() => result.current.selectChest(0));
    expect(result.current.levelIndex).toBe(0);
  });

  it("records the full per-level data shape (swaps, final arrangement, timestamps)", () => {
    const { result } = setup({ totalLevels: 1 });
    act(() => result.current.skipPractice());
    playOutLevel(result, 1600, "correct");

    const [record] = result.current.finalAttempt!.levels;
    expect(record.level).toBe(1);
    expect(record.chestCount).toBe(2);
    expect(record.swaps).toHaveLength(1);
    expect(record.finalArrangement).toHaveLength(2);
    expect(record.treasureSwapCount).toBeGreaterThanOrEqual(1);
    expect(record.animationStartedAt).not.toBeNull();
    expect(record.animationEndedAt).not.toBeNull();
    expect(record.diamondRevealedAt).not.toBe("");
    expect(record.responseAvailableAt).not.toBeNull();
    expect(record.respondedAt).not.toBeNull();
    expect(record.responseLatencyMs).toBeGreaterThanOrEqual(0);
    expect(record.completionStatus).toBe("correct");
  });
});

describe("useHiddenTreasureGame — continuous timer", () => {
  it("ends with completionStatus 'timeout' when time runs out, marking the in-flight and all remaining levels unanswered", () => {
    const { result } = setup({ totalDurationSec: 3 });
    act(() => result.current.skipPractice());
    act(() => vi.advanceTimersByTime(3500));

    expect(result.current.phase).toBe("results");
    const attempt = result.current.finalAttempt!;
    expect(attempt.completionStatus).toBe("timeout");
    expect(attempt.levels).toHaveLength(10);
    expect(attempt.unansweredLevels).toBe(10);
    expect(attempt.levels.every((l) => l.correctness === null)).toBe(true);
  });

  it("handles the timer expiring mid-animation without crashing or double-finalising", () => {
    const { result } = setup({ totalDurationSec: 2 });
    act(() => result.current.skipPractice());
    act(() => vi.advanceTimersByTime(1700)); // enters movement
    expect(result.current.levelPhase).toBe("movement");
    act(() => vi.advanceTimersByTime(1000)); // timer expires while still animating
    expect(result.current.phase).toBe("results");
    expect(result.current.finalAttempt?.completionStatus).toBe("timeout");
  });

  it("does not advance the level counter past 10 and never finalises twice", () => {
    const onComplete = vi.fn();
    const { result } = setup({ totalDurationSec: 3 }, onComplete);
    act(() => result.current.skipPractice());
    act(() => vi.advanceTimersByTime(3500));
    act(() => vi.advanceTimersByTime(3500)); // further ticks must be no-ops
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});

describe("useHiddenTreasureGame — attempt metadata", () => {
  it("stores a randomization seed and resets cleanly for a new attempt", () => {
    const { result } = setup({ totalLevels: 1 });
    act(() => result.current.skipPractice());
    playOutLevel(result, 1600, "correct");
    expect(typeof result.current.finalAttempt?.randomizationSeed).toBe("number");

    act(() => result.current.resetForNewAttempt());
    expect(result.current.phase).toBe("start");
    expect(result.current.finalAttempt).toBeNull();
  });
});
