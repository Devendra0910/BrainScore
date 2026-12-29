import { ALL_COLORS } from "../colors";
import { addRotation, makeElement } from "../elementUtils";
import { createSeededRandom, generateSeed, pick } from "../random";
import type { GeneratedQuestion, RotationDeg, ShapeKind } from "../types";
import { buildShuffledOptions, questionId, sequenceCells } from "./shared";

const DIRECTIONAL_SHAPES: ShapeKind[] = ["arrow", "chevron", "flag", "lshape", "tshape"];
const STEPS = [45, 90, 180];

/** Level 6 — spatial rotation of an asymmetric/directional object. */
export function generateLevel6(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const shape = pick(DIRECTIONAL_SHAPES, rng);
  const color = pick(ALL_COLORS, rng);
  const step = pick(STEPS, rng);
  const length = step === 180 ? 4 : 4 + Math.floor(rng() * 2); // 180° cycles are short, give others room

  let rotation: RotationDeg = 0;
  const rotations: RotationDeg[] = [rotation];
  for (let i = 1; i < length; i++) {
    rotation = addRotation(rotation, step);
    rotations.push(rotation);
  }
  // The blank sits at index length-1 (sequenceCells below), so the correct
  // continuation is that index's own value, and "last visible" is length-2.
  const correctRotation = rotations[length - 1];
  const lastVisible = rotations[length - 2];

  const elements = rotations.map((r) => makeElement({ shape, color, rotationDeg: r }));
  const cells = sequenceCells(elements, length - 1);

  const correct = [makeElement({ shape, color, rotationDeg: correctRotation })];
  const wrongDirection = addRotation(lastVisible, -step);
  const noChange = lastVisible;
  const otherStep = STEPS.find((s) => s !== step) ?? 90;
  const wrongStepSize = addRotation(lastVisible, otherStep);

  const distractors = [wrongDirection, noChange, wrongStepSize]
    .filter((r) => r !== correctRotation)
    .map((r) => [makeElement({ shape, color, rotationDeg: r })]);

  while (distractors.length < 3) {
    const filler = addRotation(correctRotation, 45 * (distractors.length + 1));
    distractors.push([makeElement({ shape, color, rotationDeg: filler })]);
  }

  const { options, correctOptionIndex } = buildShuffledOptions(
    correct,
    distractors.slice(0, 3),
    rng,
  );

  return {
    id: questionId(6, seed),
    level: 6,
    type: "rotation",
    seed,
    mode: "sequence",
    rows: 1,
    cols: length,
    cells,
    options,
    correctOptionIndex,
    rules: [`The object rotates ${step}° clockwise at each step.`],
    explanation: `Continuing the ${step}° clockwise rotation gives ${correctRotation}°.`,
    isRetry: false,
  };
}
