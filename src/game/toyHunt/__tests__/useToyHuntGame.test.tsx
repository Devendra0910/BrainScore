// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useToyHuntGame } from "../useToyHuntGame";
import type { DeviceCapability, ToyDefinition, ToyHuntConfig } from "../types";

const LIBRARY: ToyDefinition[] = [
  { id: "t1", name: "Toy 1", category: "vehicles", asset: "/toys/t1.webp" },
  { id: "t2", name: "Toy 2", category: "vehicles", asset: "/toys/t2.webp" },
  { id: "t3", name: "Toy 3", category: "vehicles", asset: "/toys/t3.webp" },
  { id: "t4", name: "Toy 4", category: "vehicles", asset: "/toys/t4.webp" },
];

const TEST_CONFIG: ToyHuntConfig = {
  gameVersion: "test",
  assetLibraryVersion: "test",
  maxDurationSec: 10,
  totalLevels: 2,
  incorrectPenaltySec: 5,
  pointsPerLevel: 10,
  timePenaltyDivisor: 5,
  maxScore: 20,
  levels: [
    { level: 1, rows: 1, cols: 2, objectsDisplayed: 2, baseCumulativeScore: 10 },
    { level: 2, rows: 1, cols: 2, objectsDisplayed: 2, baseCumulativeScore: 20 },
  ],
};

const DEVICE: DeviceCapability = {
  supported: true,
  reason: null,
  deviceType: "desktop",
  viewportWidthPx: 1200,
  viewportHeightPx: 800,
};

function setup(onComplete?: (a: unknown) => void) {
  return renderHook(() =>
    useToyHuntGame({
      participantId: "p1",
      ageMonths: 48,
      config: TEST_CONFIG,
      library: LIBRARY,
      deviceCapability: DEVICE,
      onComplete: onComplete as never,
    }),
  );
}

function otherId(targetId: string) {
  return LIBRARY.find((t) => t.id !== targetId)!.id;
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("useToyHuntGame — level progression", () => {
  it("advances exactly one level per correct selection, and completes after the final level", () => {
    const { result } = setup();

    act(() => result.current.beginPractice());
    // Skip the unscored practice round with a correct tap.
    act(() => result.current.selectObject(result.current.round.targetObjectId));

    expect(result.current.phase).toBe("playing");
    expect(result.current.levelIndex).toBe(0);

    const level1Target = result.current.round.targetObjectId;
    act(() => result.current.selectObject(level1Target));

    expect(result.current.levelIndex).toBe(1);
    expect(result.current.levelsCompleted).toBe(1);
    expect(result.current.phase).toBe("playing");

    const level2Target = result.current.round.targetObjectId;
    act(() => result.current.selectObject(level2Target));

    expect(result.current.phase).toBe("results");
    expect(result.current.levelsCompleted).toBe(2);
    expect(result.current.finalAttempt?.completionStatus).toBe("completed");
    expect(result.current.finalAttempt?.baseScore).toBe(20);
  });

  it("does not advance or reshuffle the grid on an incorrect selection", () => {
    const { result } = setup();
    act(() => result.current.beginPractice());
    act(() => result.current.selectObject(result.current.round.targetObjectId));

    const target = result.current.round.targetObjectId;
    const gridBefore = result.current.round.gridObjectIds;
    act(() => result.current.selectObject(otherId(target)));

    expect(result.current.levelIndex).toBe(0);
    expect(result.current.levelsCompleted).toBe(0);
    expect(result.current.round.gridObjectIds).toEqual(gridBefore);
    expect(result.current.round.targetObjectId).toBe(target);
    expect(result.current.totalIncorrectSelections).toBe(1);
    expect(result.current.flash?.objectId).toBe(otherId(target));
  });
});

describe("useToyHuntGame — timer", () => {
  it("applies the incorrect-selection penalty instantly to the live countdown", () => {
    const { result } = setup();
    act(() => result.current.beginPractice());
    act(() => result.current.selectObject(result.current.round.targetObjectId));

    const target = result.current.round.targetObjectId;
    act(() => result.current.selectObject(otherId(target)));
    act(() => vi.advanceTimersByTime(150));

    // 10s max, ~0s elapsed, 1 error * 5s penalty -> remaining ~5s.
    expect(result.current.remainingSeconds).toBeLessThanOrEqual(5);
    expect(result.current.remainingSeconds).toBeGreaterThan(4.5);
  });

  it("ends the attempt with completionStatus 'timeout' when the clock runs out mid-level, never resetting between levels", () => {
    const onComplete = vi.fn();
    const { result } = setup(onComplete);
    act(() => result.current.beginPractice());
    act(() => result.current.selectObject(result.current.round.targetObjectId));

    // Complete level 1 correctly, then let the clock run out during level 2.
    act(() => result.current.selectObject(result.current.round.targetObjectId));
    expect(result.current.levelsCompleted).toBe(1);

    act(() => vi.advanceTimersByTime(10_500));

    expect(result.current.phase).toBe("results");
    expect(result.current.finalAttempt?.completionStatus).toBe("timeout");
    expect(result.current.finalAttempt?.levelsCompleted).toBe(1);
    expect(result.current.finalAttempt?.levels).toHaveLength(2); // level 1 completed + level 2 incomplete
    expect(result.current.finalAttempt?.levels[1].completed).toBe(false);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("stops accepting input immediately once time has run out", () => {
    const { result } = setup();
    act(() => result.current.beginPractice());
    act(() => result.current.selectObject(result.current.round.targetObjectId));
    act(() => vi.advanceTimersByTime(10_500));

    expect(result.current.phase).toBe("results");
    const attemptBefore = result.current.finalAttempt;

    act(() => result.current.selectObject(result.current.round.targetObjectId));

    // No change: input after timeout/finish is a no-op, not a duplicate completion.
    expect(result.current.finalAttempt).toBe(attemptBefore);
  });
});

describe("useToyHuntGame — randomisation", () => {
  it("never shows duplicate objects within a single level's grid", () => {
    const { result } = setup();
    act(() => result.current.beginPractice());
    act(() => result.current.selectObject(result.current.round.targetObjectId));

    const ids = result.current.round.gridObjectIds;
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("resets to a fresh attempt on resetForNewAttempt", () => {
    const { result } = setup();
    act(() => result.current.beginPractice());
    act(() => result.current.selectObject(result.current.round.targetObjectId));
    act(() => result.current.selectObject(result.current.round.targetObjectId));
    act(() => result.current.selectObject(result.current.round.targetObjectId));

    expect(result.current.phase).toBe("results");

    act(() => result.current.resetForNewAttempt());

    expect(result.current.phase).toBe("start");
    expect(result.current.levelsCompleted).toBe(0);
    expect(result.current.finalAttempt).toBeNull();
  });
});
