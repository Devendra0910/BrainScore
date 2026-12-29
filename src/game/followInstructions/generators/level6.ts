import { COLOURS, localize } from "../config";
import { COLOUR_NAMES, SHAPE_NAMES } from "../objectLibrary";
import { createSeededRandom, generateSeed, pick, sampleUnique, shuffle } from "../random";
import { makeObject, objectPositions, questionId } from "./shared";
import type { ColourName, GeneratedQuestion, ShapeName, SizeName } from "../types";

const OTHER_SHAPES: ShapeName[] = ["square", "triangle", "rectangle", "star", "diamond"];
const SIZES_FOR_DISTINCTNESS: SizeName[] = ["small", "medium", "large"];

function generateShapeNegation(seed: number): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const circleColours = sampleUnique(COLOURS, 3, rng);
  const nonCircleShape = pick(OTHER_SHAPES, rng);
  const nonCircleColour = pick(COLOURS, rng);

  const circleObjects = circleColours.map((colour) =>
    makeObject({ kind: "shape", refId: "circle", shape: "circle", colour, size: "large" }),
  );
  const target = makeObject({ kind: "shape", refId: nonCircleShape, shape: nonCircleShape, colour: nonCircleColour, size: "large" });
  const objects = shuffle([...circleObjects, target], rng);
  const shapeName = SHAPE_NAMES.circle;

  return {
    id: questionId(6, seed),
    level: 6,
    subdomain: "relational",
    instructionTemplateId: "l6-negation-shape",
    instruction: {
      en: `Touch the shape that is not a ${shapeName.en}.`,
      hi: `वह आकृति छुओ जो ${shapeName.hi} नहीं है।`,
      mr: `जो ${shapeName.mr} नाही अशा आकृतीला स्पर्श करा.`,
    },
    objects,
    objectPositions: objectPositions(objects, rng),
    expectedSequence: [target.id],
    requiredSelections: 1,
    sceneReferenceId: null,
    explanation: `All three distractors are circles; the correct answer is the only non-circle shape.`,
  };
}

function generateColourNegation(seed: number): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const excludedColour: ColourName = pick(COLOURS, rng);
  const otherColour = pick(
    COLOURS.filter((c) => c !== excludedColour),
    rng,
  );
  const sizes = shuffle(SIZES_FOR_DISTINCTNESS, rng);

  const excludedBalls = sizes.map((size) => makeObject({ kind: "ball", refId: "ball", colour: excludedColour, size }));
  const target = makeObject({ kind: "ball", refId: "ball", colour: otherColour, size: pick(SIZES_FOR_DISTINCTNESS, rng) });
  const objects = shuffle([...excludedBalls, target], rng);
  const colourName = COLOUR_NAMES[excludedColour];

  return {
    id: questionId(6, seed),
    level: 6,
    subdomain: "relational",
    instructionTemplateId: "l6-negation-colour",
    instruction: {
      en: `Touch the ball that is not ${colourName.en}.`,
      hi: `वह गेंद छुओ जो ${colourName.hi} नहीं है।`,
      mr: `जो ${colourName.mr} नाही अशा चेंडूला स्पर्श करा.`,
    },
    objects,
    objectPositions: objectPositions(objects, rng),
    expectedSequence: [target.id],
    requiredSelections: 1,
    sceneReferenceId: null,
    explanation: `Three balls are ${localize(colourName, "en")}; the correct answer is the only differently-coloured ball.`,
  };
}

/** Level 6 — negation comprehension. Two interchangeable templates (spec
 * section 5 offers several equally-valid examples): excluding a shape, or
 * excluding a colour — each guarantees every distractor genuinely satisfies
 * the excluded attribute, and exactly one object does not. */
export function generateLevel6(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  return rng() < 0.5 ? generateShapeNegation(seed) : generateColourNegation(seed);
}
