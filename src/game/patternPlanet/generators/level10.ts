import { ALL_COLORS } from "../colors";
import { cycleIndex, makeElement } from "../elementUtils";
import { createSeededRandom, generateSeed, pick, sampleUnique } from "../random";
import type { FillKind, GeneratedQuestion, RotationDeg, ShapeKind } from "../types";
import { buildShuffledOptions, matrixCells, questionId } from "./shared";

const SHAPES: ShapeKind[] = ["circle", "square", "triangle", "star", "hexagon", "diamond"];
const DIRECTIONS: RotationDeg[] = [0, 90, 180, 270];

/** Sub-type A — independent rotation (mod 4) and quantity (mod 3) cycles, combined (matches the spec's worked example). */
function generateDualCycle(seed: number): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const arrowColor = pick(ALL_COLORS, rng);
  const dotColor = pick(ALL_COLORS.filter((c) => c !== arrowColor), rng);
  const length = 5;

  const positions = Array.from({ length }, (_, i) => ({
    dir: DIRECTIONS[cycleIndex(i, 4)],
    qty: cycleIndex(i, 3) + 1,
  }));
  const next = { dir: DIRECTIONS[cycleIndex(length, 4)], qty: cycleIndex(length, 3) + 1 };

  const cellFor = (dir: RotationDeg, qty: number) => [
    makeElement({ shape: "arrow", color: arrowColor, rotationDeg: dir, quantity: 1 }),
    makeElement({ shape: "circle", color: dotColor, size: "sm", quantity: qty }),
  ];

  const elements = positions.map((p) => cellFor(p.dir, p.qty));
  const compositeCells = [
    ...elements.map((composite) => ({ kind: "element" as const, elements: composite })),
    { kind: "blank" as const },
  ];

  const correct = cellFor(next.dir, next.qty);
  const prevQty = positions[positions.length - 1].qty;
  const prevDir = positions[positions.length - 1].dir;
  const distractors = [
    cellFor(next.dir, prevQty), // right direction, stale quantity
    cellFor(prevDir, next.qty), // right quantity, stale direction
    cellFor(DIRECTIONS[cycleIndex(DIRECTIONS.indexOf(next.dir) + 1, 4)], cycleIndex(next.qty, 3) + 1), // both off
  ];

  const { options, correctOptionIndex } = buildShuffledOptions(correct, distractors, rng);

  return {
    id: questionId(10, seed),
    level: 10,
    type: "multi-rule",
    seed,
    mode: "sequence",
    rows: 1,
    cols: length + 1,
    cells: compositeCells,
    options,
    correctOptionIndex,
    rules: [
      "The arrow rotates 90° clockwise every step (4-step cycle).",
      "The dot count cycles 1, 2, 3 independently (3-step cycle).",
    ],
    explanation: `Direction cycles every 4 steps and dot count cycles every 3 steps, independently — the next is a ${next.dir}° arrow with ${next.qty} dot(s).`,
    isRetry: false,
  };
}

/** Sub-type B — a 3x3 matrix with a third rule (checkerboard fill) layered on the usual shape/colour rules. */
function generateMatrixTriple(seed: number): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const shapes = sampleUnique(SHAPES, 3, rng);
  const colors = sampleUnique(ALL_COLORS, 3, rng);

  const blankIndex = Math.floor(rng() * 9);
  const blankRow = Math.floor(blankIndex / 3);
  const blankCol = blankIndex % 3;
  const fillFor = (r: number, c: number): FillKind => ((r + c) % 2 === 0 ? "solid" : "outline");

  const grid = Array.from({ length: 9 }, (_, i) => {
    if (i === blankIndex) return "blank" as const;
    const row = Math.floor(i / 3);
    const col = i % 3;
    return [makeElement({ shape: shapes[col], color: colors[row], fill: fillFor(row, col) })];
  });

  const correctEl = makeElement({
    shape: shapes[blankCol],
    color: colors[blankRow],
    fill: fillFor(blankRow, blankCol),
  });
  const wrongFill = fillFor(blankRow, blankCol) === "solid" ? "outline" : "solid";
  const wrongRowColor = colors[cycleIndex(blankRow + 1, 3)];
  const wrongColShape = shapes[cycleIndex(blankCol + 1, 3)];

  const distractors = [
    [makeElement({ shape: shapes[blankCol], color: colors[blankRow], fill: wrongFill })],
    [makeElement({ shape: shapes[blankCol], color: wrongRowColor, fill: fillFor(blankRow, blankCol) })],
    [makeElement({ shape: wrongColShape, color: colors[blankRow], fill: fillFor(blankRow, blankCol) })],
  ];

  const { options, correctOptionIndex } = buildShuffledOptions([correctEl], distractors, rng);

  return {
    id: questionId(10, seed),
    level: 10,
    type: "multi-rule",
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
      "Fill alternates solid/outline in a checkerboard pattern.",
    ],
    explanation: "The missing cell must satisfy the shape, colour, and fill rules simultaneously.",
    isRetry: false,
  };
}

/** Level 10 — two or three independent rules combined; the hardest level. */
export function generateLevel10(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  return rng() < 0.5 ? generateDualCycle(seed) : generateMatrixTriple(seed);
}
