import { createSeededRandom, generateSeed, pick } from "../random";
import type { EmotionKind, GeneratedQuestion } from "../types";
import { buildFaceOptions, questionId } from "./shared";

const CANDIDATES: EmotionKind[] = ["happiness", "sadness", "anger"];

/** Level 8 — subtle emotion recognition: mild intensity plus a neutral
 * distractor, matching the spec's exact example option set (section 5). */
export function generateLevel8(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const targetEmotion = pick(CANDIDATES, rng);
  const otherTwo = CANDIDATES.filter((e) => e !== targetEmotion);

  const { options, correctOptionIndex } = buildFaceOptions(targetEmotion, ["neutral", ...otherTwo], "mild", rng);

  return {
    id: questionId(8, seed),
    level: 8,
    subdomain: "discrimination",
    seed,
    instructionText: `Who looks a little ${targetEmotion === "happiness" ? "happy" : targetEmotion === "sadness" ? "sad" : "annoyed"}?`,
    promptKind: "none",
    referenceFace: null,
    scenarioId: null,
    scenarioContext: null,
    options,
    correctOptionIndex,
    explanation: `A mild ${targetEmotion} is subtler than neutral or the other mild emotions shown, but still distinguishable by the eyebrows and mouth.`,
  };
}
