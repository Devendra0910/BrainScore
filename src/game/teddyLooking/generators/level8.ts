import { generateSeed } from "../random";
import type { GeneratedQuestion } from "../types";
import { buildSingleCueQuestion } from "./shared";

/** Level 8 — subtle gaze: same 8-direction layout as level 7, but with
 * reduced pupil displacement (config.gazeStrengthFraction = 0.6). */
export function generateLevel8(seed: number = generateSeed()): GeneratedQuestion {
  return buildSingleCueQuestion(8, seed, "gaze-subtle", "Find the toy Teddy is looking at.");
}
