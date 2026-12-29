import { generateSeed } from "../random";
import type { GeneratedQuestion } from "../types";
import { buildSingleCueQuestion } from "./shared";

/** Level 6 — six-direction gaze: 6 toys at 60-degree intervals. */
export function generateLevel6(seed: number = generateSeed()): GeneratedQuestion {
  return buildSingleCueQuestion(6, seed, "gaze-six-way", "Find the toy Teddy is looking at.");
}
