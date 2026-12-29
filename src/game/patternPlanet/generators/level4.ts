import { ALL_COLORS } from "../colors";
import { makeElement } from "../elementUtils";
import { createSeededRandom, generateSeed, pick } from "../random";
import type { GeneratedQuestion, ShapeKind } from "../types";
import { buildShuffledOptions, questionId, sequenceCells } from "./shared";

const SHAPES: ShapeKind[] = ["circle", "square", "star", "triangle", "heart"];

/** Level 4 — quantity progression (increasing or decreasing count of one object). */
export function generateLevel4(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const shape = pick(SHAPES, rng);
  const color = pick(ALL_COLORS, rng);
  const increasing = rng() < 0.7; // increasing is the more intuitive default, still varied

  const start = increasing ? 1 + Math.floor(rng() * 2) : 4 + Math.floor(rng() * 2);
  const step = increasing ? 1 : -1;
  const length = 4;

  const counts = Array.from({ length }, (_, i) => start + step * i);
  // The blank sits at index length-1 (sequenceCells below), so the correct
  // continuation is that index's own value, not a value one step past it.
  const correctCount = counts[length - 1];

  const elements = counts.map((n) =>
    makeElement({ shape, color, size: "sm", quantity: n }),
  );
  const cells = sequenceCells(elements, length - 1);

  const correct = [makeElement({ shape, color, size: "sm", quantity: correctCount })];
  const prevCount = counts[length - 2];
  const wrongDirectionCount = correctCount - 2 * step; // one step the wrong way from prev
  const distractorCounts = [prevCount, wrongDirectionCount, correctCount + step]
    .filter((n) => n >= 1 && n !== correctCount);
  const uniqueDistractorCounts = Array.from(new Set(distractorCounts)).slice(0, 2);
  while (uniqueDistractorCounts.length < 2) {
    uniqueDistractorCounts.push(correctCount + uniqueDistractorCounts.length + 1);
  }

  const distractors = [
    ...uniqueDistractorCounts.map((n) => [makeElement({ shape, color, size: "sm", quantity: n })]),
    [makeElement({ shape: shape === "circle" ? "square" : "circle", color, size: "sm", quantity: correctCount })],
  ];

  const { options, correctOptionIndex } = buildShuffledOptions(correct, distractors, rng);

  return {
    id: questionId(4, seed),
    level: 4,
    type: "quantity",
    seed,
    mode: "sequence",
    rows: 1,
    cols: length,
    cells,
    options,
    correctOptionIndex,
    rules: [`Quantity ${increasing ? "increases" : "decreases"} by 1 each step: ${counts.join(", ")}, ?`],
    explanation: `The count ${increasing ? "increases" : "decreases"} by one each time, so the next is ${correctCount}.`,
    isRetry: false,
  };
}
