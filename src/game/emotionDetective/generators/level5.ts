import { createSeededRandom, generateSeed } from "../random";
import type { GeneratedQuestion } from "../types";
import { buildFaceOptions, questionId } from "./shared";

/** Level 5 — surprise recognition: 4 options. */
export function generateLevel5(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const { options, correctOptionIndex } = buildFaceOptions(
    "surprise",
    ["happiness", "sadness", "anger"],
    "strong",
    rng,
  );
  return {
    id: questionId(5, seed),
    level: 5,
    subdomain: "recognition",
    seed,
    instructionText: "Who looks surprised?",
    promptKind: "none",
    referenceFace: null,
    scenarioId: null,
    scenarioContext: null,
    options,
    correctOptionIndex,
    explanation: "The surprised face has raised eyebrows, wide open eyes, and an open mouth.",
  };
}
