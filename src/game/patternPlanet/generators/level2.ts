import { ALL_COLORS } from "../colors";
import { makeElement } from "../elementUtils";
import { createSeededRandom, generateSeed, pick, sampleUnique } from "../random";
import type { FillKind, GeneratedQuestion, ShapeKind, SizeKind } from "../types";
import { questionId } from "./shared";

const SHAPES: ShapeKind[] = ["circle", "square", "triangle", "star", "hexagon", "heart"];
const SIZES: SizeKind[] = ["sm", "md", "lg"];
const FILLS: FillKind[] = ["solid", "outline"];

type Attribute = "shape" | "color" | "size" | "fill";

/** Level 2 — classification: find the one object that doesn't belong (spec: exactly one distinguishing attribute). */
export function generateLevel2(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const attribute = pick<Attribute>(["shape", "color", "size", "fill"], rng);

  const baseShape = pick(SHAPES, rng);
  const baseColor = pick(ALL_COLORS, rng);
  const baseSize = pick(SIZES, rng);
  const baseFill = pick(FILLS, rng);

  let majorityShape = baseShape;
  let majorityColor = baseColor;
  let majoritySize = baseSize;
  let majorityFill = baseFill;
  let minorityShape = baseShape;
  let minorityColor = baseColor;
  let minoritySize = baseSize;
  let minorityFill = baseFill;

  if (attribute === "shape") {
    const [other] = sampleUnique(
      SHAPES.filter((s) => s !== baseShape),
      1,
      rng,
    );
    minorityShape = other;
  } else if (attribute === "color") {
    const [other] = sampleUnique(
      ALL_COLORS.filter((c) => c !== baseColor),
      1,
      rng,
    );
    minorityColor = other;
  } else if (attribute === "size") {
    const [other] = sampleUnique(
      SIZES.filter((s) => s !== baseSize),
      1,
      rng,
    );
    minoritySize = other;
  } else {
    minorityFill = baseFill === "solid" ? "outline" : "solid";
  }

  const majorityEl = makeElement({
    shape: majorityShape,
    color: majorityColor,
    size: majoritySize,
    fill: majorityFill,
  });
  const minorityEl = makeElement({
    shape: minorityShape,
    color: minorityColor,
    size: minoritySize,
    fill: minorityFill,
  });

  const oddPosition = Math.floor(rng() * 4);
  const group = Array.from({ length: 4 }, (_, i) => (i === oddPosition ? minorityEl : majorityEl));

  const cells = group.map((el) => ({ kind: "element" as const, elements: [el] }));
  const options = group.map((el) => [el]);

  return {
    id: questionId(2, seed),
    level: 2,
    type: "classification",
    seed,
    mode: "odd-one-out",
    rows: 2,
    cols: 2,
    cells,
    options,
    correctOptionIndex: oddPosition,
    rules: [`Three objects share the same ${attribute}; one differs only in ${attribute}.`],
    explanation: `Every object matches except the one with a different ${attribute}.`,
    isRetry: false,
  };
}
