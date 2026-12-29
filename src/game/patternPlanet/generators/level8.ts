import { ALL_COLORS } from "../colors";
import { addRotation, makeElement } from "../elementUtils";
import { createSeededRandom, generateSeed, pick, sampleUnique } from "../random";
import type { GeneratedQuestion, ShapeKind, SizeKind, VisualElement } from "../types";
import { buildShuffledOptions, matrixCells, questionId } from "./shared";

const SHAPES: ShapeKind[] = ["circle", "square", "triangle", "star", "arrow", "hexagon"];
const SIZE_ORDER: SizeKind[] = ["sm", "md", "lg"];

type Transform = { name: string; apply: (el: VisualElement) => VisualElement };

function buildTransforms(rng: () => number): Transform[] {
  const rotateDelta = pick([45, 90, 180], rng);
  const targetColor = pick(ALL_COLORS, rng);
  const sizeDelta = pick([1, -1], rng);
  const quantityDelta = pick([1, -1], rng);

  return [
    { name: `rotate ${rotateDelta}°`, apply: (el) => ({ ...el, rotationDeg: addRotation(el.rotationDeg, rotateDelta) }) },
    { name: "reflect", apply: (el) => ({ ...el, reflected: !el.reflected }) },
    {
      name: `resize ${sizeDelta > 0 ? "up" : "down"}`,
      apply: (el) => {
        const idx = SIZE_ORDER.indexOf(el.size);
        const next = Math.min(2, Math.max(0, idx + sizeDelta));
        return { ...el, size: SIZE_ORDER[next] };
      },
    },
    { name: `recolour to ${targetColor}`, apply: (el) => ({ ...el, color: targetColor }) },
    {
      name: `change quantity by ${quantityDelta}`,
      apply: (el) => ({ ...el, quantity: Math.max(1, el.quantity + quantityDelta) }),
    },
  ];
}

/** Level 8 — visual analogies: A:B :: C:?  (apply the A→B transformation to C). */
export function generateLevel8(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const [shapeA, shapeC] = sampleUnique(SHAPES, 2, rng);
  const [colorA, colorC] = sampleUnique(ALL_COLORS, 2, rng);

  const transformPool = buildTransforms(rng);
  const combineTwo = rng() < 0.3;
  const chosen = combineTwo
    ? sampleUnique(transformPool, 2, rng)
    : [pick(transformPool, rng)];

  const applyAll = (el: VisualElement) => chosen.reduce((acc, t) => t.apply(acc), el);

  const elA = makeElement({ shape: shapeA, color: colorA, size: "md" });
  const elB = applyAll(elA);
  const elC = makeElement({ shape: shapeC, color: colorC, size: "md" });
  const correctEl = applyAll(elC);

  const cells = matrixCells([[elA], [elB], [elC], "blank"]);

  // Distractors: repeat the transform on A instead of C, apply the opposite/other transform to C, leave C unchanged.
  const wrongBase = elB;
  const otherTransform = transformPool.find((t) => !chosen.includes(t)) ?? transformPool[0];
  const wrongTransform = otherTransform.apply(elC);
  const unchanged = elC;

  const distractors = [[wrongBase], [wrongTransform], [unchanged]];

  const { options, correctOptionIndex } = buildShuffledOptions([correctEl], distractors, rng);

  return {
    id: questionId(8, seed),
    level: 8,
    type: "analogy",
    seed,
    mode: "sequence",
    rows: 2,
    cols: 2,
    cells,
    options,
    correctOptionIndex,
    rules: [`Transformation: ${chosen.map((t) => t.name).join(" + ")}.`],
    explanation: `Applying the same transformation (${chosen.map((t) => t.name).join(" + ")}) used on A→B to C gives the answer.`,
    isRetry: false,
  };
}
