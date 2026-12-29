import { createSeededRandom, generateSeed } from "../random";
import { bareObjectName } from "../objectLibrary";
import { localize } from "../config";
import { makeObject, objectPositions, questionId, sampleDistinctCategoryObjects } from "./shared";
import type { GeneratedQuestion } from "../types";

/** Level 1 — basic object recognition: one target among two visually and
 * categorically distinct distractors (spec section 5, level 1). */
export function generateLevel1(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const [target, ...distractors] = sampleDistinctCategoryObjects(3, rng);

  const objects = [target, ...distractors].map((c) => makeObject({ kind: c.kind, refId: c.refId }));
  const targetObject = objects[0];
  const name = bareObjectName(targetObject);

  return {
    id: questionId(1, seed),
    level: 1,
    subdomain: "object_attribute",
    instructionTemplateId: "l1-touch-object",
    instruction: {
      en: `Touch the ${name.en}.`,
      hi: `${name.hi} को छुओ।`,
      mr: `${name.mr} ला स्पर्श करा.`,
    },
    objects,
    objectPositions: objectPositions(objects, rng),
    expectedSequence: [targetObject.id],
    requiredSelections: 1,
    sceneReferenceId: null,
    explanation: `The instruction asks for the ${localize(name, "en")}.`,
  };
}
