import { createSeededRandom, generateSeed, pick, sampleUnique } from "../random";
import type { EmotionKind, GeneratedQuestion } from "../types";
import { buildFaceOptions, questionId } from "./shared";

/** Confusable pairs the age group can reliably distinguish (spec section 5, level 7). */
const SIMILAR_PAIRS: { target: EmotionKind; confusable: EmotionKind; instruction: string }[] = [
  { target: "fear", confusable: "surprise", instruction: "Who looks scared rather than surprised?" },
  { target: "anger", confusable: "disgust", instruction: "Who looks angry rather than disgusted?" },
  { target: "sadness", confusable: "disappointment", instruction: "Who looks sad rather than disappointed?" },
  { target: "happiness", confusable: "excitement", instruction: "Who looks happy rather than excited?" },
];

const OTHER_POOL: EmotionKind[] = ["happiness", "sadness", "anger", "fear", "surprise", "disgust"];

/** Level 7 — similar emotion discrimination: the confusable pair's "wrong"
 * side is always present as a distractor, so the player must genuinely
 * discriminate rather than just recognise the broad emotional valence. */
export function generateLevel7(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const { target, confusable, instruction } = pick(SIMILAR_PAIRS, rng);
  const extraDistractors = sampleUnique(
    OTHER_POOL.filter((e) => e !== target && e !== confusable),
    2,
    rng,
  );

  const { options, correctOptionIndex } = buildFaceOptions(
    target,
    [confusable, ...extraDistractors],
    "moderate",
    rng,
  );

  return {
    id: questionId(7, seed),
    level: 7,
    subdomain: "discrimination",
    seed,
    instructionText: instruction,
    promptKind: "none",
    referenceFace: null,
    scenarioId: null,
    scenarioContext: null,
    options,
    correctOptionIndex,
    explanation: `${target} and ${confusable} can look similar; the correct option matches ${target} specifically.`,
  };
}
