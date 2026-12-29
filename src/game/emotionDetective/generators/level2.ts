import { createSeededRandom, generateSeed } from "../random";
import type { GeneratedQuestion } from "../types";
import { buildFaceOptions, questionId } from "./shared";

/** Level 2 — sadness recognition: 2 options, high intensity. */
export function generateLevel2(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const { options, correctOptionIndex } = buildFaceOptions("sadness", ["happiness"], "strong", rng);
  return {
    id: questionId(2, seed),
    level: 2,
    subdomain: "recognition",
    seed,
    instructionText: "Who looks sad?",
    promptKind: "none",
    referenceFace: null,
    scenarioId: null,
    scenarioContext: null,
    options,
    correctOptionIndex,
    explanation: "The sad face has drooping eyebrows and a downturned mouth.",
  };
}
