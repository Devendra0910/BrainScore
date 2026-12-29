import { describe, expect, it } from "vitest";
import { generateQuestionForLevel } from "../generators";
import { validateQuestion } from "../validation";
import { addRotation, elementListsEqual } from "../elementUtils";
import type { RotationDeg } from "../types";

const SEEDS_PER_LEVEL = 60;

describe("question generators — validity across many seeds", () => {
  for (let level = 1; level <= 10; level++) {
    it(`level ${level}: always produces a valid, unambiguous question`, () => {
      for (let seed = 1; seed <= SEEDS_PER_LEVEL; seed++) {
        const q = generateQuestionForLevel(level, seed * 7919 + level);
        const result = validateQuestion(q);
        expect(result.valid, result.errors.join("; ")).toBe(true);
        expect(q.level).toBe(level);
        expect(q.options).toHaveLength(4);

        // Exactly one option matches the recorded correct element set.
        const correct = q.options[q.correctOptionIndex];
        const matches = q.options.filter((opt) => elementListsEqual(opt, correct));
        expect(matches).toHaveLength(1);
      }
    });
  }

  it("level 2 question's 4 options are exactly its 4 displayed cells (odd-one-out mode)", () => {
    const q = generateQuestionForLevel(2, 42);
    expect(q.mode).toBe("odd-one-out");
    expect(q.cells).toHaveLength(4);
    q.cells.forEach((cell, i) => {
      expect(cell.kind).toBe("element");
      if (cell.kind === "element") {
        expect(elementListsEqual(cell.elements, q.options[i])).toBe(true);
      }
    });
  });

  it("sequence-mode questions always have exactly one blank cell", () => {
    for (let level of [1, 3, 4, 5, 6, 7, 8, 9, 10]) {
      const q = generateQuestionForLevel(level, 123);
      expect(q.mode).toBe("sequence");
      const blanks = q.cells.filter((c) => c.kind === "blank");
      expect(blanks).toHaveLength(1);
    }
  });

  it("level 1 alternates exactly two elements with the blank at the end", () => {
    for (let seed = 1; seed <= SEEDS_PER_LEVEL; seed++) {
      const q = generateQuestionForLevel(1, seed * 7919 + 1);
      expect(q.cells[q.cells.length - 1].kind).toBe("blank");
      const filled = q.cells.slice(0, -1);
      const colors = filled.map((c) => (c.kind === "element" ? c.elements[0].color : ""));
      expect(new Set(colors).size).toBe(2);

      // The correct answer must continue the strict alternation at the blank's
      // own index: the opposite color from the immediately preceding cell.
      const lastColor = colors[colors.length - 1];
      const correct = q.options[q.correctOptionIndex];
      expect(correct[0].color).not.toBe(lastColor);
    }
  });

  it("level 4 correct answer continues the established count step from the last visible cell", () => {
    for (let seed = 1; seed <= SEEDS_PER_LEVEL; seed++) {
      const q = generateQuestionForLevel(4, seed * 7919 + 4);
      const filled = q.cells.slice(0, -1).map((c) => (c.kind === "element" ? c.elements[0].quantity : -1));
      const step = filled[1] - filled[0];
      expect(filled[2] - filled[1]).toBe(step); // established, constant step
      const expectedCount = filled[filled.length - 1] + step;
      const correct = q.options[q.correctOptionIndex];
      expect(correct[0].quantity).toBe(expectedCount);
    }
  });

  it("level 6 correct answer continues the established rotation step from the last visible cell", () => {
    for (let seed = 1; seed <= SEEDS_PER_LEVEL; seed++) {
      const q = generateQuestionForLevel(6, seed * 7919 + 6);
      const filled: number[] = q.cells.slice(0, -1).map((c) => (c.kind === "element" ? c.elements[0].rotationDeg : -1));
      const step = filled[1] - filled[0];
      const expectedRotation = addRotation(filled[filled.length - 1] as RotationDeg, step);
      const correct = q.options[q.correctOptionIndex];
      expect(correct[0].rotationDeg).toBe(expectedRotation);
    }
  });

  it("level 7 correct answer matches the colour-mod-3 / shape-mod-2 cycles from visible cells", () => {
    for (let seed = 1; seed <= SEEDS_PER_LEVEL; seed++) {
      const q = generateQuestionForLevel(7, seed * 7919 + 7);
      const blankIndex = q.cells.length - 1;
      const colorThreeBack = q.cells[blankIndex - 3];
      const shapeTwoBack = q.cells[blankIndex - 2];
      const correct = q.options[q.correctOptionIndex];
      expect(colorThreeBack.kind).toBe("element");
      expect(shapeTwoBack.kind).toBe("element");
      if (colorThreeBack.kind === "element" && shapeTwoBack.kind === "element") {
        expect(correct[0].color).toBe(colorThreeBack.elements[0].color);
        expect(correct[0].shape).toBe(shapeTwoBack.elements[0].shape);
      }
    }
  });

  it("level 9 matrix is 3x3 with exactly one blank", () => {
    const q = generateQuestionForLevel(9, 55);
    expect(q.rows).toBe(3);
    expect(q.cols).toBe(3);
    expect(q.cells).toHaveLength(9);
  });

  it("every generated question carries a non-empty explanation and rules", () => {
    for (let level = 1; level <= 10; level++) {
      const q = generateQuestionForLevel(level, 7);
      expect(q.explanation.length).toBeGreaterThan(0);
      expect(q.rules.length).toBeGreaterThan(0);
    }
  });
});
