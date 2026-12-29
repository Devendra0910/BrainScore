import { ALL_COLORS } from "../colors";
import { makeElement } from "../elementUtils";
import { createSeededRandom, generateSeed, pick, sampleUnique } from "../random";
import type { GeneratedQuestion, ShapeKind } from "../types";
import { buildShuffledOptions, questionId, sequenceCells } from "./shared";

const SHAPES: ShapeKind[] = ["circle", "square", "triangle", "star", "heart"];

/** Level 1 — simple two-element alternating pattern (e.g. red circle, blue circle, ...). */
export function generateLevel1(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const shape = pick(SHAPES, rng);
  const [colorA, colorB, colorC] = sampleUnique(ALL_COLORS, 3, rng);
  const length = 5 + Math.floor(rng() * 2); // 5 or 6

  const sequenceColors = Array.from({ length }, (_, i) => (i % 2 === 0 ? colorA : colorB));
  const blankIndex = length - 1;
  const correctColor = sequenceColors[blankIndex]; // same parity rule as the displayed sequence
  const wrongColor = correctColor === colorA ? colorB : colorA;

  const elements = sequenceColors.map((c) => makeElement({ shape, color: c }));
  const cells = sequenceCells(elements, length - 1);

  const correct = [makeElement({ shape, color: correctColor })];
  const distractors = [
    [makeElement({ shape, color: wrongColor })],
    [makeElement({ shape, color: colorC })],
    [makeElement({ shape: shape === "circle" ? "square" : "circle", color: correctColor })],
  ];

  const { options, correctOptionIndex } = buildShuffledOptions(correct, distractors, rng);

  return {
    id: questionId(1, seed),
    level: 1,
    type: "alternating",
    seed,
    mode: "sequence",
    rows: 1,
    cols: length,
    cells,
    options,
    correctOptionIndex,
    rules: [`Colours alternate ${colorA}, ${colorB} every other position.`],
    explanation: `The sequence alternates between ${colorA} and ${colorB}. The next one should be ${correctColor}.`,
    isRetry: false,
  };
}
