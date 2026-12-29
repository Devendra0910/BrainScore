import { COLOURS, localize } from "../config";
import { COLOUR_NAMES, SIZE_NAMES, bareObjectName } from "../objectLibrary";
import { createSeededRandom, generateSeed, pick, sampleUnique } from "../random";
import { makeObject, objectPositions, questionId, sampleDistinctCategoryObjects } from "./shared";
import type { GeneratedQuestion, SizeName } from "../types";

/** Level 10 — three-step instruction combining object recognition, size
 * disambiguation, and colour disambiguation across 8 objects (spec section
 * 5, level 10): "Touch the {named object}, then the {size} ball, then the
 * {colour} car." */
export function generateLevel10(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);

  const namedGroup = sampleDistinctCategoryObjects(4, rng).map((c) => makeObject({ kind: c.kind, refId: c.refId }));
  const namedTarget = namedGroup[0];

  const ballColour = pick(COLOURS, rng);
  const targetBallSize: SizeName = pick(["small", "large"], rng);
  const otherBallSize: SizeName = targetBallSize === "small" ? "large" : "small";
  const targetBall = makeObject({ kind: "ball", refId: "ball", colour: ballColour, size: targetBallSize });
  const balls = [targetBall, makeObject({ kind: "ball", refId: "ball", colour: ballColour, size: otherBallSize })];

  const [carColourX, carColourY] = sampleUnique(COLOURS, 2, rng);
  const targetCar = makeObject({ kind: "car", refId: "car", colour: carColourX, size: "large" });
  const cars = [targetCar, makeObject({ kind: "car", refId: "car", colour: carColourY, size: "large" })];

  const objects = [...namedGroup, ...balls, ...cars];

  const namedName = bareObjectName(namedTarget);
  const ballSizeName = SIZE_NAMES[targetBallSize];
  const carColourName = COLOUR_NAMES[carColourX];

  return {
    id: questionId(10, seed),
    level: 10,
    subdomain: "sequential",
    instructionTemplateId: "l10-three-step",
    instruction: {
      en: `Touch the ${namedName.en}, then the ${ballSizeName.en} ball, then the ${carColourName.en} car.`,
      hi: `${namedName.hi} को छुओ, फिर ${ballSizeName.hi} गेंद को छुओ, फिर ${carColourName.hi} कार को छुओ।`,
      mr: `${namedName.mr}ला स्पर्श करा, मग ${ballSizeName.mr} चेंडूला स्पर्श करा, मग ${carColourName.mr} गाडीला स्पर्श करा.`,
    },
    objects,
    objectPositions: objectPositions(objects, rng),
    expectedSequence: [namedTarget.id, targetBall.id, targetCar.id],
    requiredSelections: 3,
    sceneReferenceId: null,
    explanation: `Three steps: recognise ${localize(namedName, "en")}, then disambiguate the ball by size, then the car by colour.`,
  };
}
