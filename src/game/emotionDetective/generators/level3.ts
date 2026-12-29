import { createSeededRandom, generateSeed } from "../random";
import type { GeneratedQuestion } from "../types";
import { buildFaceOptions, questionId } from "./shared";

/** Level 3 — anger recognition: 3 options. */
export function generateLevel3(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const { options, correctOptionIndex } = buildFaceOptions("anger", ["happiness", "surprise"], "strong", rng);
  return {
    id: questionId(3, seed),
    level: 3,
    subdomain: "recognition",
    seed,
    instructionText: "Who looks angry?",
    promptKind: "none",
    referenceFace: null,
    scenarioId: null,
    scenarioContext: null,
    options,
    correctOptionIndex,
    explanation: "The angry face has eyebrows pulled down and in, with pressed lips.",
  };
}
