import { ALL_COLORS } from "../colors";
import { cycleIndex, makeElement } from "../elementUtils";
import { createSeededRandom, generateSeed, pick, sampleUnique } from "../random";
import type { GeneratedQuestion, ShapeKind, VisualElement } from "../types";
import { buildShuffledOptions, questionId, sequenceCells } from "./shared";

const SHAPES: ShapeKind[] = ["circle", "square", "star", "triangle", "hexagon"];

const TEMPLATES: Record<string, string[]> = {
  AAB: ["A", "A", "B"],
  ABB: ["A", "B", "B"],
  AABB: ["A", "A", "B", "B"],
  AAAB: ["A", "A", "A", "B"],
  ABCB: ["A", "B", "C", "B"],
};

/** Level 5 — grouped repetition patterns (AAB, ABB, AABB, AAAB, ABCB), shown visually. */
export function generateLevel5(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const templateName = pick(Object.keys(TEMPLATES), rng);
  const template = TEMPLATES[templateName];
  const slotNames = Array.from(new Set(template));

  const shapes = sampleUnique(SHAPES, slotNames.length, rng);
  const colors = sampleUnique(ALL_COLORS, slotNames.length + 1, rng);
  const slotElements: Record<string, VisualElement> = {};
  slotNames.forEach((slot, i) => {
    slotElements[slot] = makeElement({ shape: shapes[i], color: colors[i] });
  });

  const repeats = 2 + (template.length <= 3 ? 1 : 0); // keep total length reasonable
  const fullSequence = Array.from(
    { length: repeats * template.length + 1 },
    (_, i) => template[cycleIndex(i, template.length)],
  );
  const blankIndex = fullSequence.length - 1;
  const elements = fullSequence.map((slot) => slotElements[slot]);
  const cells = sequenceCells(elements, blankIndex);

  const correctSlot = template[cycleIndex(blankIndex, template.length)];
  const correct = [slotElements[correctSlot]];
  const otherSlotEls = slotNames
    .filter((s) => s !== correctSlot)
    .map((s) => slotElements[s]);
  const nearMiss = makeElement({
    shape: slotElements[correctSlot].shape,
    color: colors[colors.length - 1],
  });

  const distractorPool = [...otherSlotEls.map((el) => [el]), [nearMiss]];
  while (distractorPool.length < 3) {
    distractorPool.push([
      makeElement({ shape: pick(SHAPES, rng), color: pick(ALL_COLORS, rng) }),
    ]);
  }

  const { options, correctOptionIndex } = buildShuffledOptions(
    correct,
    distractorPool.slice(0, 3),
    rng,
  );

  return {
    id: questionId(5, seed),
    level: 5,
    type: "grouped",
    seed,
    mode: "sequence",
    rows: 1,
    cols: fullSequence.length,
    cells,
    options,
    correctOptionIndex,
    rules: [`Objects repeat in groups following the pattern ${templateName}.`],
    explanation: `The ${templateName} pattern repeats; the missing slot is "${correctSlot}".`,
    isRetry: false,
  };
}
