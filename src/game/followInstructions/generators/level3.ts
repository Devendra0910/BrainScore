import { COLOURS, localize } from "../config";
import { SUPERLATIVE_NAMES } from "../objectLibrary";
import { createSeededRandom, generateSeed, pick } from "../random";
import { makeObject, objectPositions, questionId } from "./shared";
import type { SizeName } from "../types";
import type { GeneratedQuestion } from "../types";

const SIZES: SizeName[] = ["small", "medium", "large"];

/** Level 3 — comparative size comprehension: the same car illustration at
 * three scales, identical in every other attribute (spec section 5, level 3). */
export function generateLevel3(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const colour = pick(COLOURS, rng);
  const objects = SIZES.map((size) => makeObject({ kind: "car", refId: "car", colour, size }));
  const superlative = pick(["small", "large"] as const, rng);
  const target = objects.find((o) => o.size === superlative)!;
  const superlativeName = SUPERLATIVE_NAMES[superlative];

  return {
    id: questionId(3, seed),
    level: 3,
    subdomain: "object_attribute",
    instructionTemplateId: "l3-touch-superlative-car",
    instruction: {
      en: `Touch the ${superlativeName.en} car.`,
      hi: `${superlativeName.hi} कार को छुओ।`,
      mr: `${superlativeName.mr} गाडीला स्पर्श करा.`,
    },
    objects,
    objectPositions: objectPositions(objects, rng),
    expectedSequence: [target.id],
    requiredSelections: 1,
    sceneReferenceId: null,
    explanation: `The instruction asks for the ${localize(superlativeName, "en")} car.`,
  };
}
