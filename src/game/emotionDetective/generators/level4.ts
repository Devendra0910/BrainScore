import { createSeededRandom, generateSeed } from "../random";
import type { GeneratedQuestion } from "../types";
import { buildFaceOptions, questionId } from "./shared";

/** Level 4 — fear recognition: 4 options. */
export function generateLevel4(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const { options, correctOptionIndex } = buildFaceOptions(
    "fear",
    ["happiness", "sadness", "anger"],
    "strong",
    rng,
  );
  return {
    id: questionId(4, seed),
    level: 4,
    subdomain: "recognition",
    seed,
    instructionText: "Who looks scared?",
    promptKind: "none",
    referenceFace: null,
    scenarioId: null,
    scenarioContext: null,
    options,
    correctOptionIndex,
    explanation: "The scared face has raised eyebrows, wide eyes, and an open mouth.",
  };
}
