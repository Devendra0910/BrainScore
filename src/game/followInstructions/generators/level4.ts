import { COLOURS, localize } from "../config";
import { COLOUR_NAMES, SIZE_NAMES } from "../objectLibrary";
import { createSeededRandom, generateSeed, sampleUnique } from "../random";
import { makeObject, objectPositions, questionId } from "./shared";
import type { SizeName } from "../types";
import type { GeneratedQuestion } from "../types";

const SIZES: SizeName[] = ["small", "large"];

/** Level 4 — multiple attribute comprehension: a full 2x2 grid of {2
 * colours} x {2 sizes} squares, so every distractor matches the target on
 * exactly one attribute but never both (spec section 5, level 4). */
export function generateLevel4(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const [colourA, colourB] = sampleUnique(COLOURS, 2, rng);

  const objects = [
    makeObject({ kind: "shape", refId: "square", shape: "square", colour: colourA, size: SIZES[0] }),
    makeObject({ kind: "shape", refId: "square", shape: "square", colour: colourA, size: SIZES[1] }),
    makeObject({ kind: "shape", refId: "square", shape: "square", colour: colourB, size: SIZES[0] }),
    makeObject({ kind: "shape", refId: "square", shape: "square", colour: colourB, size: SIZES[1] }),
  ];

  const target = objects[Math.floor(rng() * objects.length)];
  const colourName = COLOUR_NAMES[target.colour!];
  const sizeName = SIZE_NAMES[target.size!];

  return {
    id: questionId(4, seed),
    level: 4,
    subdomain: "object_attribute",
    instructionTemplateId: "l4-touch-size-colour-square",
    instruction: {
      en: `Touch the ${sizeName.en} ${colourName.en} square.`,
      hi: `${sizeName.hi} ${colourName.hi} वर्ग को छुओ।`,
      mr: `${sizeName.mr} ${colourName.mr} चौरसाला स्पर्श करा.`,
    },
    objects,
    objectPositions: objectPositions(objects, rng),
    expectedSequence: [target.id],
    requiredSelections: 1,
    sceneReferenceId: null,
    explanation: `The instruction asks for the ${localize(sizeName, "en")} ${localize(colourName, "en")} square — distractors share only one of the two requested attributes.`,
  };
}
