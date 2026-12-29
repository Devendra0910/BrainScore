import { ALL_COLORS } from "../colors";
import { addRotation, elementListsEqual } from "../elementUtils";
import { pick, shuffle, type RandomFn } from "../random";
import type { PromptCell, VisualElement } from "../types";

export function sequenceCells(
  elements: VisualElement[],
  blankIndex: number,
): PromptCell[] {
  return elements.map((el, i) =>
    i === blankIndex ? { kind: "blank" } : { kind: "element", elements: [el] },
  );
}

export function matrixCells(
  grid: (VisualElement[] | "blank")[],
): PromptCell[] {
  return grid.map((cell) =>
    cell === "blank" ? { kind: "blank" } : { kind: "element", elements: cell },
  );
}

function jitter(composite: VisualElement[], rng: RandomFn): VisualElement[] {
  const idx = composite.length - 1;
  const el = composite[idx];
  const attr = pick(["color", "rotationDeg", "quantity", "size"] as const, rng);
  const jittered: VisualElement =
    attr === "color"
      ? { ...el, color: pick(ALL_COLORS.filter((c) => c !== el.color), rng) }
      : attr === "rotationDeg"
        ? { ...el, rotationDeg: addRotation(el.rotationDeg, 45) }
        : attr === "quantity"
          ? { ...el, quantity: el.quantity + 1 }
          : { ...el, size: el.size === "lg" ? "sm" : "lg" };
  return composite.map((e, i) => (i === idx ? jittered : e));
}

/**
 * Shuffles [correct, ...distractors] into a random answer order, guaranteeing
 * all 4 are visually distinct (small random tweaks break any accidental
 * collision, e.g. a clamped transform landing back on the original) and
 * reports where the correct answer landed.
 */
export function buildShuffledOptions(
  correct: VisualElement[],
  distractors: VisualElement[][],
  rng: RandomFn,
): { options: VisualElement[][]; correctOptionIndex: number } {
  const accepted: VisualElement[][] = [correct];
  for (const distractor of distractors) {
    let candidate = distractor;
    let guard = 0;
    while (accepted.some((a) => elementListsEqual(a, candidate)) && guard < 15) {
      candidate = jitter(candidate, rng);
      guard += 1;
    }
    accepted.push(candidate);
  }

  const order = shuffle(
    accepted.map((_, i) => i),
    rng,
  );
  const options = order.map((i) => accepted[i]);
  const correctOptionIndex = order.indexOf(0);
  return { options, correctOptionIndex };
}

export function questionId(level: number, seed: number): string {
  return `pp-l${level}-${seed}`;
}
