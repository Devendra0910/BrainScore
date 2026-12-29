import { ALL_COLORS } from "../colors";
import { cycleIndex, makeElement } from "../elementUtils";
import { createSeededRandom, generateSeed, sampleUnique } from "../random";
import type { GeneratedQuestion, ShapeKind } from "../types";
import { buildShuffledOptions, matrixCells, questionId } from "./shared";

const SHAPES: ShapeKind[] = ["circle", "square", "triangle", "star", "hexagon", "diamond"];

/**
 * Level 9 — classic 3x3 matrix: shape is constant down each column, colour is
 * constant across each row. The missing cell must satisfy both at once.
 */
export function generateLevel9(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const shapes = sampleUnique(SHAPES, 3, rng); // one per column
  const colors = sampleUnique(ALL_COLORS, 3, rng); // one per row

  const blankIndex = Math.floor(rng() * 9);
  const blankRow = Math.floor(blankIndex / 3);
  const blankCol = blankIndex % 3;

  const grid = Array.from({ length: 9 }, (_, i) => {
    if (i === blankIndex) return "blank" as const;
    const row = Math.floor(i / 3);
    const col = i % 3;
    return [makeElement({ shape: shapes[col], color: colors[row] })];
  });

  const correctEl = makeElement({ shape: shapes[blankCol], color: colors[blankRow] });

  const wrongRowColor = colors[cycleIndex(blankRow + 1, 3)];
  const wrongColShape = shapes[cycleIndex(blankCol + 1, 3)];
  const distractors = [
    [makeElement({ shape: shapes[blankCol], color: wrongRowColor })], // right column, wrong row
    [makeElement({ shape: wrongColShape, color: colors[blankRow] })], // right row, wrong column
    [makeElement({ shape: wrongColShape, color: wrongRowColor })], // both wrong
  ];

  const { options, correctOptionIndex } = buildShuffledOptions([correctEl], distractors, rng);

  return {
    id: questionId(9, seed),
    level: 9,
    type: "matrix3x3",
    seed,
    mode: "sequence",
    rows: 3,
    cols: 3,
    cells: matrixCells(grid),
    options,
    correctOptionIndex,
    rules: [
      "Each column keeps the same shape down every row.",
      "Each row keeps the same colour across every column.",
    ],
    explanation: `The missing cell must be column ${blankCol + 1}'s shape (${shapes[blankCol]}) in row ${blankRow + 1}'s colour (${colors[blankRow]}).`,
    isRetry: false,
  };
}
