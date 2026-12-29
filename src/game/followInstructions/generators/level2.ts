import { COLOURS, localize } from "../config";
import { COLOUR_NAMES } from "../objectLibrary";
import { createSeededRandom, generateSeed, pick, shuffle } from "../random";
import { makeObject, objectPositions, questionId } from "./shared";
import type { GeneratedQuestion } from "../types";

/** Level 2 — colour comprehension: four identically-shaped, identically-
 * sized balls differing only by colour (spec section 5, level 2). */
export function generateLevel2(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const colours = shuffle(COLOURS, rng);
  const objects = colours.map((colour) => makeObject({ kind: "ball", refId: "ball", colour, size: "large" }));
  const target = pick(objects, rng);
  const colourName = COLOUR_NAMES[target.colour!];

  return {
    id: questionId(2, seed),
    level: 2,
    subdomain: "object_attribute",
    instructionTemplateId: "l2-touch-colour-ball",
    instruction: {
      en: `Touch the ${colourName.en} ball.`,
      hi: `${colourName.hi} गेंद को छुओ।`,
      mr: `${colourName.mr} चेंडूला स्पर्श करा.`,
    },
    objects,
    objectPositions: objectPositions(objects, rng),
    expectedSequence: [target.id],
    requiredSelections: 1,
    sceneReferenceId: null,
    explanation: `The instruction asks for the ${localize(colourName, "en")} ball.`,
  };
}
