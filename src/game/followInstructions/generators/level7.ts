import { bareObjectName } from "../objectLibrary";
import { createSeededRandom, generateSeed } from "../random";
import { makeObject, objectPositions, questionId, sampleDistinctCategoryObjects } from "./shared";
import type { GeneratedQuestion } from "../types";

/** Level 7 — two-step instruction: "Touch the A, then the B" — the spoken
 * order and the required selection order are identical (spec section 5,
 * level 7); level 9 is where that assumption is deliberately broken. */
export function generateLevel7(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const candidates = sampleDistinctCategoryObjects(6, rng);
  const objects = candidates.map((c) => makeObject({ kind: c.kind, refId: c.refId }));
  const [first, second] = objects;
  const firstName = bareObjectName(first);
  const secondName = bareObjectName(second);

  return {
    id: questionId(7, seed),
    level: 7,
    subdomain: "sequential",
    instructionTemplateId: "l7-two-step-then",
    instruction: {
      en: `Touch the ${firstName.en}, then the ${secondName.en}.`,
      hi: `${firstName.hi} को छुओ, फिर ${secondName.hi} को छुओ।`,
      mr: `${firstName.mr}ला स्पर्श करा, मग ${secondName.mr}ला स्पर्श करा.`,
    },
    objects,
    objectPositions: objectPositions(objects, rng),
    expectedSequence: [first.id, second.id],
    requiredSelections: 2,
    sceneReferenceId: null,
    explanation: `Touch ${firstName.en} first, then ${secondName.en} — selecting them in the wrong order is a sequence error.`,
  };
}
