import { makeElement } from "../elementUtils";
import { createSeededRandom, generateSeed, sampleUnique, shuffle } from "../random";
import { ALL_COLORS } from "../colors";
import type { GeneratedQuestion, ShapeKind } from "../types";
import { buildShuffledOptions, questionId, sequenceCells } from "./shared";

const SHAPES: ShapeKind[] = ["circle", "square", "triangle", "star", "hexagon", "heart"];

/** Level 7 — two independent cycles running at once (e.g. colour cycles every 3, shape every 2). */
export function generateLevel7(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const colorCycle = sampleUnique(ALL_COLORS, 3, rng);
  const shapeCycle = sampleUnique(SHAPES, 2, rng);
  const length = 5 + Math.floor(rng() * 2); // 5 or 6

  const elements = Array.from({ length }, (_, i) =>
    makeElement({
      color: colorCycle[i % 3],
      shape: shapeCycle[i % 2],
    }),
  );
  const cells = sequenceCells(elements, length - 1);

  // The blank sits at index length-1, so reuse that index's own cycle values
  // rather than length's (they have opposite parity/phase from index length-1).
  const correctColor = colorCycle[(length - 1) % 3];
  const correctShape = shapeCycle[(length - 1) % 2];
  const correct = [makeElement({ color: correctColor, shape: correctShape })];

  const allCombos = colorCycle.flatMap((c) => shapeCycle.map((s) => makeElement({ color: c, shape: s })));
  const distractorCombos = shuffle(
    allCombos.filter((el) => !(el.color === correctColor && el.shape === correctShape)),
    rng,
  ).slice(0, 3);

  const { options, correctOptionIndex } = buildShuffledOptions(
    correct,
    distractorCombos.map((el) => [el]),
    rng,
  );

  return {
    id: questionId(7, seed),
    level: 7,
    type: "two-rules",
    seed,
    mode: "sequence",
    rows: 1,
    cols: length,
    cells,
    options,
    correctOptionIndex,
    rules: [
      `Colour cycles every 3 steps: ${colorCycle.join(", ")}.`,
      `Shape cycles every 2 steps: ${shapeCycle.join(", ")}.`,
    ],
    explanation: `Both cycles continue independently, giving a ${correctColor} ${correctShape}.`,
    isRetry: false,
  };
}
