import { CHARACTER_APPEARANCES } from "../faces/faceParams";
import { createSeededRandom, generateSeed, pick, sampleUnique } from "../random";
import type { EmotionKind, GeneratedQuestion } from "../types";
import { buildFaceOptions, questionId } from "./shared";

const PRIMARY_EMOTIONS: EmotionKind[] = ["happiness", "sadness", "anger", "fear", "surprise"];

/** Level 6 — emotion matching across identities: a reference face sets the
 * target emotion; exactly one of 4 different characters shares it. */
export function generateLevel6(seed: number = generateSeed()): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const targetEmotion = pick(PRIMARY_EMOTIONS, rng);
  const distractorEmotions = sampleUnique(
    PRIMARY_EMOTIONS.filter((e) => e !== targetEmotion),
    3,
    rng,
  );
  const referenceCharacterId = pick(CHARACTER_APPEARANCES, rng).id;

  const { options, correctOptionIndex } = buildFaceOptions(targetEmotion, distractorEmotions, "strong", rng, [
    referenceCharacterId,
  ]);

  return {
    id: questionId(6, seed),
    level: 6,
    subdomain: "discrimination",
    seed,
    instructionText: "Who feels the same way?",
    promptKind: "reference-face",
    referenceFace: { characterId: referenceCharacterId, emotion: targetEmotion, intensity: "strong" },
    scenarioId: null,
    scenarioContext: null,
    options,
    correctOptionIndex,
    explanation: `The reference face shows ${targetEmotion}; the matching option shows the same emotion on a different character.`,
  };
}
