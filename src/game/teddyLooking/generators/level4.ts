import { generateSeed } from "../random";
import type { GeneratedQuestion } from "../types";
import { buildSingleCueQuestion } from "./shared";

/** Level 4 — eye gaze only: head stays forward, 4 cardinal toy positions. */
export function generateLevel4(seed: number = generateSeed()): GeneratedQuestion {
  return buildSingleCueQuestion(4, seed, "gaze-four-way", "Find the toy Teddy is looking at.");
}
