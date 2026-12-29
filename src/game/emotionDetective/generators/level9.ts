import { CHARACTER_APPEARANCES } from "../faces/faceParams";
import { createSeededRandom, generateSeed, pick, sampleUnique } from "../random";
import type { GeneratedQuestion } from "../types";
import { TWO_PERSPECTIVE_SCENARIOS } from "../scenarios/scenarioLibrary";
import { buildFaceOptions, questionId } from "./shared";

/** Level 9 — different emotional perspectives: two characters experience
 * different outcomes from the same event; the player identifies the
 * highlighted (target) character's likely emotion. */
export function generateLevel9(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const scenario = pick(TWO_PERSPECTIVE_SCENARIOS, rng);
  const [leftCharacterId, rightCharacterId] = sampleUnique(CHARACTER_APPEARANCES, 2, rng).map((c) => c.id);
  const targetSide: "left" | "right" = rng() < 0.5 ? "left" : "right";

  const { options, correctOptionIndex } = buildFaceOptions(
    scenario.targetEmotion,
    scenario.distractorEmotions,
    "strong",
    rng,
    [leftCharacterId, rightCharacterId],
  );

  return {
    id: questionId(9, seed),
    level: 9,
    subdomain: "understanding",
    seed,
    instructionText: scenario.instructionText,
    promptKind: "scenario",
    referenceFace: null,
    scenarioId: scenario.id,
    scenarioContext: { leftCharacterId, rightCharacterId, targetSide },
    options,
    correctOptionIndex,
    explanation: scenario.explanation,
  };
}
