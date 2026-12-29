import { generateSeed } from "../random";
import type { GeneratedQuestion } from "../types";
import { validateQuestion } from "../validation";
import { generateLevel1 } from "./level1";
import { generateLevel2 } from "./level2";
import { generateLevel3 } from "./level3";
import { generateLevel4 } from "./level4";
import { generateLevel5 } from "./level5";
import { generateLevel6 } from "./level6";
import { generateLevel7 } from "./level7";
import { generateLevel8 } from "./level8";
import { generateLevel9 } from "./level9";
import { generateLevel10 } from "./level10";

const GENERATORS: Record<number, (seed?: number) => GeneratedQuestion> = {
  1: generateLevel1,
  2: generateLevel2,
  3: generateLevel3,
  4: generateLevel4,
  5: generateLevel5,
  6: generateLevel6,
  7: generateLevel7,
  8: generateLevel8,
  9: generateLevel9,
  10: generateLevel10,
};

const MAX_ATTEMPTS = 25;

/** Retries with a seed *derived* from the original on each attempt — reusing
 * the identical seed after a validation failure would just regenerate the
 * same invalid question forever — while staying fully reproducible from the
 * one seed passed in (or a fresh random one when omitted). */
export function generateQuestionForLevel(level: number, seed?: number): GeneratedQuestion {
  const generator = GENERATORS[level];
  if (!generator) throw new Error(`No generator for level ${level}`);

  const baseSeed = seed ?? generateSeed();
  let lastErrors: string[] = [];
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const q = generator(baseSeed + attempt * 7919);
    const result = validateQuestion(q);
    if (result.valid) return q;
    lastErrors = result.errors;
  }
  throw new Error(`Failed to generate a valid level ${level} question after ${MAX_ATTEMPTS} attempts: ${lastErrors.join("; ")}`);
}

/** Pre-generates and validates every question up front (spec section 11:
 * "Pre-generate all ten questions before the assessment starts"). Derives
 * each level's seed from one attempt-level seed so the whole set is
 * reproducible from a single stored `randomizationSeed`. */
export function generateFullQuestionSet(totalLevels: number, attemptSeed: number = generateSeed()): GeneratedQuestion[] {
  return Array.from({ length: totalLevels }, (_, i) => generateQuestionForLevel(i + 1, attemptSeed + i * 104729));
}
