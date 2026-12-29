import { bareObjectName } from "../objectLibrary";
import { createSeededRandom, generateSeed, pick } from "../random";
import { makeObject, objectPositions, questionId, sampleDistinctCategoryObjects } from "./shared";
import type { GeneratedQuestion, Localized } from "../types";

type TemplateId = "l9-before" | "l9-after-suffix" | "l9-after-prefix";

/**
 * Level 9 — temporal comprehension. `touchFirst` / `touchSecond` are
 * structured roles, not sentence positions — expectedSequence is built
 * directly from these roles (spec section 11: "do not infer the correct
 * sequence by simply extracting object names in their spoken order").
 * "before": mentions touchSecond before touchFirst (genuine reorder).
 * "after-suffix": "Touch A after touching B" — mentions touchSecond(A)
 * before touchFirst(B) (genuine reorder).
 * "after-prefix": "After touching B, touch A" — mentions touchFirst(B)
 * before touchSecond(A) (mention order happens to match execution order —
 * still tests "after" comprehension, just without the reorder challenge).
 */
function buildInstruction(template: TemplateId, firstName: Localized, secondName: Localized): Localized {
  switch (template) {
    case "l9-before":
      return {
        en: `Before touching the ${secondName.en}, touch the ${firstName.en}.`,
        hi: `${secondName.hi} को छूने से पहले, ${firstName.hi} को छुओ।`,
        mr: `${secondName.mr}ला स्पर्श करण्यापूर्वी, ${firstName.mr}ला स्पर्श करा.`,
      };
    case "l9-after-suffix":
      return {
        en: `Touch the ${secondName.en} after touching the ${firstName.en}.`,
        hi: `${firstName.hi} को छूने के बाद, ${secondName.hi} को छुओ।`,
        mr: `${firstName.mr}ला स्पर्श केल्यानंतर, ${secondName.mr}ला स्पर्श करा.`,
      };
    case "l9-after-prefix":
      return {
        en: `After touching the ${firstName.en}, touch the ${secondName.en}.`,
        hi: `${firstName.hi} को छूने के बाद, ${secondName.hi} को छुओ।`,
        mr: `${firstName.mr}ला स्पर्श केल्यानंतर, ${secondName.mr}ला स्पर्श करा.`,
      };
  }
}

export function generateLevel9(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const candidates = sampleDistinctCategoryObjects(6, rng);
  const objects = candidates.map((c) => makeObject({ kind: c.kind, refId: c.refId }));
  const [touchFirst, touchSecond] = objects;
  const template = pick<TemplateId>(["l9-before", "l9-after-suffix", "l9-after-prefix"], rng);
  const instruction = buildInstruction(template, bareObjectName(touchFirst), bareObjectName(touchSecond));

  return {
    id: questionId(9, seed),
    level: 9,
    subdomain: "sequential",
    instructionTemplateId: template,
    instruction,
    objects,
    objectPositions: objectPositions(objects, rng),
    expectedSequence: [touchFirst.id, touchSecond.id],
    requiredSelections: 2,
    sceneReferenceId: null,
    explanation: `The instruction's mention order differs from the required touch order for the "before"/"after" templates.`,
  };
}
