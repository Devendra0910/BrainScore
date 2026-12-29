import { createSeededRandom, generateSeed } from "../random";
import type { GeneratedQuestion } from "../types";
import { buildFaceOptions, questionId } from "./shared";

/** Level 1 — happiness recognition: 2 options, high intensity. */
export function generateLevel1(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const { options, correctOptionIndex } = buildFaceOptions("happiness", ["sadness"], "strong", rng);
  return {
    id: questionId(1, seed),
    level: 1,
    subdomain: "recognition",
    seed,
    instructionText: "Who looks happy?",
    promptKind: "none",
    referenceFace: null,
    scenarioId: null,
    scenarioContext: null,
    options,
    correctOptionIndex,
    explanation: "The happy face has a big smile and raised cheeks.",
  };
}
