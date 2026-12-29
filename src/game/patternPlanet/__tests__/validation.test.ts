import { describe, expect, it } from "vitest";
import { makeElement } from "../elementUtils";
import { validateQuestion } from "../validation";
import type { GeneratedQuestion } from "../types";

function baseQuestion(overrides: Partial<GeneratedQuestion> = {}): GeneratedQuestion {
  return {
    id: "test-q",
    level: 1,
    type: "alternating",
    seed: 1,
    mode: "sequence",
    rows: 1,
    cols: 4,
    cells: [
      { kind: "element", elements: [makeElement({ color: "red" })] },
      { kind: "element", elements: [makeElement({ color: "blue" })] },
      { kind: "element", elements: [makeElement({ color: "red" })] },
      { kind: "blank" },
    ],
    options: [
      [makeElement({ color: "blue" })],
      [makeElement({ color: "green" })],
      [makeElement({ color: "yellow" })],
      [makeElement({ color: "orange" })],
    ],
    correctOptionIndex: 0,
    rules: ["colours alternate"],
    explanation: "it alternates",
    isRetry: false,
    ...overrides,
  };
}

describe("validateQuestion", () => {
  it("accepts a well-formed sequence question", () => {
    expect(validateQuestion(baseQuestion()).valid).toBe(true);
  });

  it("rejects duplicate options in sequence mode", () => {
    const q = baseQuestion({
      options: [
        [makeElement({ color: "blue" })],
        [makeElement({ color: "blue" })], // duplicate of option 0
        [makeElement({ color: "yellow" })],
        [makeElement({ color: "orange" })],
      ],
    });
    const result = validateQuestion(q);
    expect(result.valid).toBe(false);
    expect(result.errors.join(" ")).toMatch(/identical/i);
  });

  it("allows 3 identical + 1 different in odd-one-out mode", () => {
    const el = makeElement({ shape: "triangle" });
    const odd = makeElement({ shape: "circle" });
    const q = baseQuestion({
      mode: "odd-one-out",
      rows: 2,
      cols: 2,
      cells: [
        { kind: "element", elements: [el] },
        { kind: "element", elements: [el] },
        { kind: "element", elements: [odd] },
        { kind: "element", elements: [el] },
      ],
      options: [[el], [el], [odd], [el]],
      correctOptionIndex: 2,
    });
    expect(validateQuestion(q).valid).toBe(true);
  });

  it("rejects a question with no blank cell in sequence mode", () => {
    const q = baseQuestion({
      cells: [
        { kind: "element", elements: [makeElement({ color: "red" })] },
        { kind: "element", elements: [makeElement({ color: "blue" })] },
        { kind: "element", elements: [makeElement({ color: "red" })] },
        { kind: "element", elements: [makeElement({ color: "blue" })] },
      ],
    });
    const result = validateQuestion(q);
    expect(result.valid).toBe(false);
    expect(result.errors.join(" ")).toMatch(/blank/i);
  });

  it("rejects a question with more than one blank cell", () => {
    const q = baseQuestion({
      cells: [
        { kind: "element", elements: [makeElement({ color: "red" })] },
        { kind: "blank" },
        { kind: "blank" },
        { kind: "element", elements: [makeElement({ color: "blue" })] },
      ],
    });
    expect(validateQuestion(q).valid).toBe(false);
  });

  it("rejects an out-of-range correctOptionIndex", () => {
    const q = baseQuestion({ correctOptionIndex: 9 });
    expect(validateQuestion(q).valid).toBe(false);
  });

  it("rejects a question missing an explanation", () => {
    const q = baseQuestion({ explanation: "" });
    expect(validateQuestion(q).valid).toBe(false);
  });

  it("rejects a cells array whose length doesn't match rows*cols", () => {
    const q = baseQuestion({ rows: 2, cols: 2 }); // cells still has 4 — but rows*cols=4 too, so make it mismatch
    q.cols = 3;
    expect(validateQuestion(q).valid).toBe(false);
  });

  it("flags insufficient visible examples to establish the pattern", () => {
    const q = baseQuestion({
      cells: [
        { kind: "element", elements: [makeElement({ color: "red" })] },
        { kind: "blank" },
        { kind: "element", elements: [makeElement({ color: "blue" })] },
      ],
      cols: 3,
    });
    const result = validateQuestion(q);
    expect(result.valid).toBe(false);
    expect(result.errors.join(" ")).toMatch(/insufficient/i);
  });
});
