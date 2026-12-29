import { CHARACTER_APPEARANCES } from "../faces/faceParams";
import { createSeededRandom, generateSeed, pick } from "../random";
import type { GeneratedQuestion } from "../types";
import { EXPECTATION_REALITY_SCENARIOS } from "../scenarios/scenarioLibrary";
import { buildFaceOptions, questionId } from "./shared";

/** Level 10 — expectations versus reality: a short expectation -> outcome
 * sequence for one character; the player identifies the likely emotional
 * response to the gap (or match) between the two. */
export function generateLevel10(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const scenario = pick(EXPECTATION_REALITY_SCENARIOS, rng);
  const characterId = pick(CHARACTER_APPEARANCES, rng).id;

  const { options, correctOptionIndex } = buildFaceOptions(
    scenario.targetEmotion,
    scenario.distractorEmotions,
    "strong",
    rng,
    [characterId],
  );

  return {
    id: questionId(10, seed),
    level: 10,
    subdomain: "understanding",
    seed,
    instructionText: scenario.instructionText,
    promptKind: "scenario",
    referenceFace: null,
    scenarioId: scenario.id,
    scenarioContext: { characterId },
    options,
    correctOptionIndex,
    explanation: scenario.explanation,
  };
}
