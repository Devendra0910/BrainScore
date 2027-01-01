// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useParentQuestionnaire } from "../useParentQuestionnaire";
import { QUESTIONNAIRE_ITEMS } from "../questions";
import { DOMAINS, MAX_SCORE_PER_DOMAIN } from "../config";

function setup(onComplete?: (a: unknown) => void) {
  return renderHook(() =>
    useParentQuestionnaire({ participantId: "p1", onComplete: onComplete as never }),
  );
}

describe("useParentQuestionnaire", () => {
  it("starts on the start phase and moves to answering on begin()", () => {
    const { result } = setup();
    expect(result.current.phase).toBe("start");
    act(() => result.current.begin());
    expect(result.current.phase).toBe("answering");
    expect(result.current.questionIndex).toBe(0);
    expect(result.current.currentItem?.id).toBe(QUESTIONNAIRE_ITEMS[0].id);
  });

  it("advances exactly one question per answer and records it against the right item", () => {
    const { result } = setup();
    act(() => result.current.begin());
    act(() => result.current.answer(2));
    expect(result.current.questionIndex).toBe(1);
    expect(result.current.currentItem?.id).toBe(QUESTIONNAIRE_ITEMS[1].id);
  });

  it("goBack returns to the previous question and shows its previously recorded answer", () => {
    const { result } = setup();
    act(() => result.current.begin());
    act(() => result.current.answer(1));
    expect(result.current.selectedAnswer).toBeNull();
    act(() => result.current.goBack());
    expect(result.current.questionIndex).toBe(0);
    expect(result.current.selectedAnswer).toBe(1);
  });

  it("finishes after the last item, computing domain scores and calling onComplete once", () => {
    const onComplete = vi.fn();
    const { result } = setup(onComplete);
    act(() => result.current.begin());

    for (let i = 0; i < QUESTIONNAIRE_ITEMS.length; i++) {
      act(() => result.current.answer(2));
    }

    expect(result.current.phase).toBe("results");
    const attempt = result.current.finalAttempt!;
    expect(attempt.domainScores).toHaveLength(DOMAINS.length);
    expect(attempt.domainScores.every((d) => d.score === MAX_SCORE_PER_DOMAIN)).toBe(true);
    expect(attempt.totalScore).toBe(DOMAINS.length * MAX_SCORE_PER_DOMAIN);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("resetForNewAttempt clears answers and returns to the start phase", () => {
    const { result } = setup();
    act(() => result.current.begin());
    act(() => result.current.answer(1));
    act(() => result.current.resetForNewAttempt());
    expect(result.current.phase).toBe("start");
    expect(result.current.finalAttempt).toBeNull();
  });
});
