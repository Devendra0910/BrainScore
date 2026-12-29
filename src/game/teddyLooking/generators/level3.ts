import { generateSeed } from "../random";
import type { GeneratedQuestion } from "../types";
import { buildSingleCueQuestion } from "./shared";

/** Level 3 — head orientation across 4 cardinal directions. */
export function generateLevel3(seed: number = generateSeed()): GeneratedQuestion {
  return buildSingleCueQuestion(3, seed, "head-four-way", "Find the toy Teddy is looking at.");
}
