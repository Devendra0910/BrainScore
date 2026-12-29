import { ALL_COLORS } from "../colors";
import { cycleIndex, makeElement } from "../elementUtils";
import { createSeededRandom, generateSeed, sampleUnique } from "../random";
import type { GeneratedQuestion, ShapeKind } from "../types";
import { buildShuffledOptions, questionId, sequenceCells } from "./shared";

const SHAPES: ShapeKind[] = ["star", "circle", "square", "triangle", "hexagon", "heart", "diamond"];

/** Level 3 — three-element repeating cycle, with a randomised missing position. */
export function generateLevel3(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const shapes = sampleUnique(SHAPES, 3, rng);
  const colors = sampleUnique(ALL_COLORS, 4, rng); // 4th reserved for a distractor

  const cycle = shapes.map((shape, i) => makeElement({ shape, color: colors[i] }));
  const length = 6 + Math.floor(rng() * 2); // 6 or 7

  // Blank must appear after at least one full cycle so the pattern is established.
  const blankIndex = 3 + Math.floor(rng() * (length - 3));

  const elements = Array.from({ length }, (_, i) => cycle[cycleIndex(i, 3)]);
  const cells = sequenceCells(elements, blankIndex);

  const correctCycleIdx = cycleIndex(blankIndex, 3);
  const correct = [cycle[correctCycleIdx]];
  const otherTwo = cycle.filter((_, i) => i !== correctCycleIdx);
  const nearMiss = makeElement({
    shape: cycle[correctCycleIdx].shape,
    color: colors[3],
  });

  const { options, correctOptionIndex } = buildShuffledOptions(
    correct,
    [[otherTwo[0]], [otherTwo[1]], [nearMiss]],
    rng,
  );

  return {
    id: questionId(3, seed),
    level: 3,
    type: "three-repeat",
    seed,
    mode: "sequence",
    rows: 1,
    cols: length,
    cells,
    options,
    correctOptionIndex,
    rules: [
      `Three objects repeat in a fixed cycle: ${cycle.map((c) => `${c.color} ${c.shape}`).join(" → ")} → repeat.`,
    ],
    explanation: `Position ${blankIndex + 1} in the cycle is a ${correct[0].color} ${correct[0].shape}.`,
    isRetry: false,
  };
}
