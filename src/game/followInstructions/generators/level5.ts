import { SPATIAL_REF_NAMES, bareObjectName } from "../objectLibrary";
import { createSeededRandom, generateSeed, pick } from "../random";
import { makeObject, objectPositions, questionId, sampleDistinctCategoryObjects } from "./shared";
import type { GeneratedQuestion, SpatialRefName, SpatialRelation } from "../types";

const SURFACE_REFS: SpatialRefName[] = ["table", "chair", "shelf", "bed"];
const CONTAINER_REFS: SpatialRefName[] = ["box", "basket", "cupboard", "bag"];

const RELATION_PHRASE_EN: Record<SpatialRelation, string> = {
  above: "above",
  below: "below",
  on: "on",
  under: "under",
  inside: "inside",
  outside: "outside",
};
const RELATION_WORD_HI: Record<SpatialRelation, string> = {
  above: "ऊपर",
  below: "नीचे",
  on: "ऊपर",
  under: "नीचे",
  inside: "अंदर",
  outside: "बाहर",
};
const RELATION_WORD_MR: Record<SpatialRelation, string> = {
  above: "वर",
  below: "खाली",
  on: "वर",
  under: "खाली",
  inside: "आत",
  outside: "बाहेर",
};

/** Level 5 — spatial relationship comprehension. The knowledge map (spec
 * section 2B) names exactly two relational pairs: "above and below" (for
 * surface-type reference objects) and "inside and outside" (for container-
 * type reference objects) — scoped here to those two unambiguous pairs
 * rather than all six relation words spec section 5 lists as "possible". */
export function generateLevel5(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const isSurface = rng() < 0.5;
  const relationPair: [SpatialRelation, SpatialRelation] = isSurface ? ["above", "below"] : ["inside", "outside"];
  const referenceId = pick(isSurface ? SURFACE_REFS : CONTAINER_REFS, rng);
  const objectCount = 2 + Math.floor(rng() * 3); // 2-4
  const targetRelation = pick(relationPair, rng);
  const otherRelation = relationPair[0] === targetRelation ? relationPair[1] : relationPair[0];
  const targetIndex = Math.floor(rng() * objectCount);

  const candidates = sampleDistinctCategoryObjects(objectCount, rng);
  const objects = candidates.map((c, i) =>
    makeObject({
      kind: c.kind,
      refId: c.refId,
      spatial: { relation: i === targetIndex ? targetRelation : otherRelation, referenceId },
    }),
  );

  const target = objects[targetIndex];
  const name = bareObjectName(target);
  const refName = SPATIAL_REF_NAMES[referenceId];

  return {
    id: questionId(5, seed),
    level: 5,
    subdomain: "relational",
    instructionTemplateId: "l5-touch-spatial",
    instruction: {
      en: `Touch the ${name.en} ${RELATION_PHRASE_EN[targetRelation]} the ${refName.en}.`,
      hi: `${refName.hi} के ${RELATION_WORD_HI[targetRelation]} वाले ${name.hi} को छुओ।`,
      mr: `${refName.mr}च्या ${RELATION_WORD_MR[targetRelation]} असलेल्या ${name.mr}ला स्पर्श करा.`,
    },
    objects,
    objectPositions: objectPositions(objects, rng),
    expectedSequence: [target.id],
    requiredSelections: 1,
    sceneReferenceId: referenceId,
    explanation: `The instruction asks for the object ${RELATION_PHRASE_EN[targetRelation]} the ${refName.en}.`,
  };
}
