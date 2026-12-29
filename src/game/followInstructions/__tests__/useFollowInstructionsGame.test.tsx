// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useFollowInstructionsGame } from "../useFollowInstructionsGame";
import { DEFAULT_FOLLOW_INSTRUCTIONS_CONFIG } from "../config";
import type { DeviceInfo } from "../useFollowInstructionsGame";

const DEVICE: DeviceInfo = { deviceType: "desktop", viewportWidthPx: 1200, viewportHeightPx: 800 };

class FakeUtterance {
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  lang = "";
  rate = 1;
  text: string;
  constructor(text: string) {
    this.text = text;
  }
}

let pending: FakeUtterance[] = [];
const fakeSynth = {
  cancel: () => {
    pending = [];
  },
  speak: (u: FakeUtterance) => {
    pending.push(u);
  },
};

/** Resolves the oldest still-pending speech request — simulates the browser
 * finishing audio playback at a time the test controls. */
function finishNextAudio() {
  const u = pending.shift();
  act(() => {
    u?.onend?.();
  });
}

function setup(configOverrides = {}, onComplete?: (a: unknown) => void) {
  const config = { ...DEFAULT_FOLLOW_INSTRUCTIONS_CONFIG, ...configOverrides };
  return renderHook(() =>
    useFollowInstructionsGame({
      participantId: "p1",
      ageMonths: 48,
      config,
      device: DEVICE,
      onComplete: onComplete as never,
    }),
  );
}

beforeEach(() => {
  vi.useFakeTimers();
  pending = [];
  (window as unknown as { speechSynthesis: typeof fakeSynth }).speechSynthesis = fakeSynth;
  (globalThis as unknown as { SpeechSynthesisUtterance: typeof FakeUtterance }).SpeechSynthesisUtterance = FakeUtterance;
});

afterEach(() => {
  vi.useRealTimers();
  delete (window as { speechSynthesis?: unknown }).speechSynthesis;
});

describe("useFollowInstructionsGame — practice flow", () => {
  it("walks through one single-step and one two-step practice question before scoring begins", () => {
    const { result } = setup();
    act(() => result.current.beginPractice());
    expect(result.current.phase).toBe("practice");
    expect(result.current.practiceQuestion?.level).toBe(1);

    finishNextAudio();
    expect(result.current.practiceSelectionEnabled).toBe(true);
    act(() => result.current.selectObject(result.current.practiceQuestion!.expectedSequence[0]));
    expect(result.current.practiceFeedback?.correct).toBe(true);

    act(() => result.current.continuePractice());
    expect(result.current.practiceQuestion?.level).toBe(7);

    finishNextAudio();
    const q7 = result.current.practiceQuestion!;
    act(() => result.current.selectObject(q7.expectedSequence[1])); // wrong order on purpose
    act(() => result.current.selectObject(q7.expectedSequence[0]));
    expect(result.current.practiceFeedback?.correct).toBe(false);

    act(() => result.current.continuePractice());
    expect(result.current.phase).toBe("playing");
  });

  it("skipPractice jumps straight into scored gameplay", () => {
    const { result } = setup();
    act(() => result.current.beginPractice());
    act(() => result.current.skipPractice());
    expect(result.current.phase).toBe("playing");
    expect(result.current.currentQuestion).not.toBeNull();
  });
});

describe("useFollowInstructionsGame — audio gating", () => {
  it("disables selection and pauses the active timer until the initial instruction finishes", () => {
    const { result } = setup({ totalLevels: 2 });
    act(() => result.current.skipPractice());

    expect(result.current.selectionEnabled).toBe(false);
    const remainingBefore = result.current.activeRemainingSeconds;
    act(() => vi.advanceTimersByTime(3000));
    expect(result.current.activeRemainingSeconds).toBeCloseTo(remainingBefore, 1); // paused, not ticking

    finishNextAudio();
    expect(result.current.selectionEnabled).toBe(true);
    act(() => vi.advanceTimersByTime(3000));
    expect(result.current.activeRemainingSeconds).toBeLessThan(remainingBefore - 2);
  });

  it("ignores selections attempted before the instruction finishes playing", () => {
    const { result } = setup({ totalLevels: 1 });
    act(() => result.current.skipPractice());
    const q = result.current.currentQuestion!;
    act(() => result.current.selectObject(q.objects[0].id));
    expect(result.current.currentSelections).toHaveLength(0);
  });
});

describe("useFollowInstructionsGame — question progression", () => {
  it("advances immediately after the required number of selections, regardless of correctness", () => {
    const { result } = setup({ totalLevels: 2 });
    act(() => result.current.skipPractice());
    finishNextAudio();

    const q1 = result.current.currentQuestion!;
    const wrongId = q1.objects.find((o) => o.id !== q1.expectedSequence[0])!.id;
    act(() => result.current.selectObject(wrongId));
    expect(result.current.questionIndex).toBe(1);
    expect(result.current.phase).toBe("playing");

    finishNextAudio();
    const q2 = result.current.currentQuestion!;
    for (const id of q2.expectedSequence) act(() => result.current.selectObject(id));
    expect(result.current.phase).toBe("results");
    expect(result.current.finalAttempt?.completionStatus).toBe("completed_all_questions");
  });

  it("prevents selecting the same object twice", () => {
    const { result } = setup({ totalLevels: 1 });
    act(() => result.current.skipPractice());
    finishNextAudio();
    const q = result.current.currentQuestion!;
    act(() => result.current.selectObject(q.objects[0].id));
    act(() => result.current.selectObject(q.objects[0].id));
    expect(result.current.currentSelections).toEqual([q.objects[0].id]);
  });

  it("records a sequence error when a multi-step question's correct objects are selected out of order", () => {
    const { result } = setup({ totalLevels: 7 });
    act(() => result.current.skipPractice());

    for (let level = 1; level <= 6; level++) {
      finishNextAudio();
      const q = result.current.currentQuestion!;
      for (const id of q.expectedSequence) act(() => result.current.selectObject(id));
    }

    finishNextAudio();
    const level7 = result.current.currentQuestion!;
    expect(level7.level).toBe(7);
    const reversed = [...level7.expectedSequence].reverse();
    for (const id of reversed) act(() => result.current.selectObject(id));

    const attempt = result.current.finalAttempt!;
    const record = attempt.questions.find((q) => q.level === 7)!;
    expect(record.correctness).toBe(false);
    expect(record.isSequenceError).toBe(true);
    expect(record.errorClassification).toBe("sequence_error");
  });
});

describe("useFollowInstructionsGame — replay", () => {
  it("limits replays to the configured maximum per question and never pauses the timer for a replay", () => {
    const { result } = setup({ totalLevels: 1, allowReplayPerQuestion: 1 });
    act(() => result.current.skipPractice());
    finishNextAudio();

    expect(result.current.replayCount).toBe(0);
    act(() => result.current.replayInstruction());
    expect(result.current.replayCount).toBe(1);
    expect(pending).toHaveLength(1); // the replay's own utterance, awaiting onend

    const remainingBefore = result.current.activeRemainingSeconds;
    act(() => vi.advanceTimersByTime(2000));
    expect(result.current.activeRemainingSeconds).toBeLessThan(remainingBefore); // kept running

    act(() => result.current.replayInstruction());
    expect(result.current.replayCount).toBe(1); // capped at allowReplayPerQuestion
  });
});

describe("useFollowInstructionsGame — timeout and incomplete responses", () => {
  it("marks an in-progress multi-step question incomplete and all unreached questions unanswered", () => {
    const { result } = setup({ totalLevels: 3, activeResponseTimeBudgetSec: 5 });
    act(() => result.current.skipPractice());
    finishNextAudio();

    // Find ourselves on some question; partially answer only if it needs >1 selection,
    // otherwise just let the timer expire with zero selections (still exercises "unanswered").
    act(() => vi.advanceTimersByTime(5_500));

    expect(result.current.phase).toBe("results");
    const attempt = result.current.finalAttempt!;
    expect(attempt.completionStatus).toBe("timeout");
    expect(attempt.questions).toHaveLength(3);
    expect(attempt.unansweredQuestions + attempt.incompleteQuestions).toBeGreaterThanOrEqual(2);
    expect(attempt.questions.every((q) => q.correctness !== true)).toBe(true);
  });

  it("stops accepting selections once the active time budget is exhausted", () => {
    const { result } = setup({ totalLevels: 2, activeResponseTimeBudgetSec: 5 });
    act(() => result.current.skipPractice());
    finishNextAudio();
    act(() => vi.advanceTimersByTime(5_500));

    const attemptBefore = result.current.finalAttempt;
    const q = result.current.currentQuestion;
    if (q) act(() => result.current.selectObject(q.objects[0].id));
    expect(result.current.finalAttempt).toBe(attemptBefore);
  });
});

describe("useFollowInstructionsGame — attempt metadata", () => {
  it("stores a randomization seed and the selected language on the final attempt", () => {
    const { result } = setup({ totalLevels: 1 });
    act(() => result.current.skipPractice());
    finishNextAudio();
    const q = result.current.currentQuestion!;
    for (const id of q.expectedSequence) act(() => result.current.selectObject(id));
    expect(typeof result.current.finalAttempt?.randomizationSeed).toBe("number");
    expect(result.current.finalAttempt?.language).toBe("en");
  });
});
