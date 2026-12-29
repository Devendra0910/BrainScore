import { generateSeed } from "../random";
import { generateValidatedSequence } from "../validation";
import type { GeneratedQuestion } from "../types";
import { buildPracticeQuestion, generateQuestionSequence } from "./sequence";

/** Pre-generates and validates all 20 questions before the scored timer
 * starts (spec section 16). Returns the seed actually used, so an attempt
 * can be reproduced later even if an earlier seed failed validation. */
export function generateFullQuestionSet(initialSeed?: number): { seed: number; questions: GeneratedQuestion[] } {
  return generateValidatedSequence(
    (seed) => generateQuestionSequence(seed),
    initialSeed ?? generateSeed(),
    generateSeed,
  );
}

export { generateQuestionSequence, buildPracticeQuestion };
