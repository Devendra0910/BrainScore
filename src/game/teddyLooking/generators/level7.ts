import { generateSeed } from "../random";
import type { GeneratedQuestion } from "../types";
import { buildSingleCueQuestion } from "./shared";

/** Level 7 — eight-direction gaze: 8 toys at 45-degree intervals. */
export function generateLevel7(seed: number = generateSeed()): GeneratedQuestion {
  return buildSingleCueQuestion(7, seed, "gaze-eight-way", "Find the toy Teddy is looking at.");
}
