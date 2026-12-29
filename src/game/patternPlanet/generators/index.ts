import { generateValidated } from "../validation";
import { generateSeed } from "../random";
import type { GeneratedQuestion } from "../types";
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

export function generateQuestionForLevel(level: number, seed?: number): GeneratedQuestion {
  const generator = GENERATORS[level];
  if (!generator) {
    throw new Error(`No question generator registered for level ${level}`);
  }
  return generateValidated(() => generator(seed ?? generateSeed()));
}

export interface LevelQuestionSet {
  level: number;
  primary: GeneratedQuestion;
  /** Pre-generated, used only if the first answer at this level is wrong (spec: "generate a different question of equivalent difficulty"). */
  retry: GeneratedQuestion;
}

/**
 * Pre-generates and validates every question (primary + retry) needed for a
 * full attempt, before the timer starts (spec section 10).
 */
export function generateFullQuestionSet(totalLevels: number): LevelQuestionSet[] {
  return Array.from({ length: totalLevels }, (_, i) => {
    const level = i + 1;
    const primary = generateQuestionForLevel(level);
    let retry = generateQuestionForLevel(level);
    // Ensure the retry is actually a different question, not a lucky identical re-roll.
    let guard = 0;
    while (retry.id === primary.id && guard < 10) {
      retry = generateQuestionForLevel(level);
      guard += 1;
    }
    return { level, primary, retry: { ...retry, isRetry: true } };
  });
}
