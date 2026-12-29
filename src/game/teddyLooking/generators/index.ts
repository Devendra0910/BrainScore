import { generateSeed } from "../random";
import type { GeneratedQuestion } from "../types";
import { generateValidated } from "../validation";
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
  if (!generator) throw new Error(`No generator for level ${level}`);
  // Re-roll a fresh seed per retry attempt when the caller didn't pin one —
  // otherwise a validation failure would regenerate the identical question.
  return generateValidated(() => generator(seed ?? generateSeed()));
}

/** Pre-generates and validates every question up front (spec: "Pre-generate
 * and validate all ten questions" before the scored timer starts). */
export function generateFullQuestionSet(totalLevels: number): GeneratedQuestion[] {
  return Array.from({ length: totalLevels }, (_, i) => generateQuestionForLevel(i + 1));
}
