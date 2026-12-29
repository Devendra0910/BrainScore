import { COLOURS, localize } from "../config";
import { COLOUR_NAMES, SIZE_NAMES } from "../objectLibrary";
import { createSeededRandom, generateSeed, pick, sampleUnique } from "../random";
import { makeObject, objectPositions, questionId } from "./shared";
import type { GeneratedQuestion, SizeName } from "../types";

/** "गेंद" (ball) is grammatically feminine in Hindi — छोटी/बड़ी, not छोटा/बड़ा. */
const BALL_SIZE_HI: Record<"small" | "large", string> = { small: "छोटी", large: "बड़ी" };

/** Level 8 — multiple attributes + sequence: "Touch the small red ball,
 * then the blue car" (spec section 5, level 8). The first selection needs
 * colour+size disambiguation; the second needs only colour. */
export function generateLevel8(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const [ballColourA, ballColourB, ballColourC] = sampleUnique(COLOURS, 3, rng);
  const targetBallSize: SizeName = pick(["small", "large"], rng);
  const otherBallSize: SizeName = targetBallSize === "small" ? "large" : "small";

  const targetBall = makeObject({ kind: "ball", refId: "ball", colour: ballColourA, size: targetBallSize });
  const balls = [
    makeObject({ kind: "ball", refId: "ball", colour: ballColourA, size: otherBallSize }),
    targetBall,
    makeObject({ kind: "ball", refId: "ball", colour: ballColourB, size: "medium" }),
    makeObject({ kind: "ball", refId: "ball", colour: ballColourC, size: "medium" }),
  ];

  const [carColourX, carColourY] = sampleUnique(COLOURS, 2, rng);
  const targetIsX = rng() < 0.5;
  const targetCarColour = targetIsX ? carColourX : carColourY;
  const otherCarColour = targetIsX ? carColourY : carColourX;
  const targetCar = makeObject({ kind: "car", refId: "car", colour: targetCarColour, size: "large" });
  const cars = [targetCar, makeObject({ kind: "car", refId: "car", colour: otherCarColour, size: "large" })];

  const objects = [...balls, ...cars];
  const ballSizeName = SIZE_NAMES[targetBallSize];
  const ballColourName = COLOUR_NAMES[ballColourA];
  const carColourName = COLOUR_NAMES[targetCarColour];

  return {
    id: questionId(8, seed),
    level: 8,
    subdomain: "sequential",
    instructionTemplateId: "l8-attribute-then-colour",
    instruction: {
      en: `Touch the ${ballSizeName.en} ${ballColourName.en} ball, then the ${carColourName.en} car.`,
      hi: `${BALL_SIZE_HI[targetBallSize]} ${ballColourName.hi} गेंद को छुओ, फिर ${carColourName.hi} कार को छुओ।`,
      mr: `${ballSizeName.mr} ${ballColourName.mr} चेंडूला स्पर्श करा, मग ${carColourName.mr} गाडीला स्पर्श करा.`,
    },
    objects,
    objectPositions: objectPositions(objects, rng),
    expectedSequence: [targetBall.id, targetCar.id],
    requiredSelections: 2,
    sceneReferenceId: null,
    explanation: `First the ${localize(ballSizeName, "en")} ${localize(ballColourName, "en")} ball (needs colour+size), then the ${localize(carColourName, "en")} car (needs colour only).`,
  };
}
