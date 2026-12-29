import { generateSeed } from "../random";
import type { GeneratedQuestion } from "../types";
import { buildSingleCueQuestion } from "./shared";

/** Level 2 — head and eye orientation only (no pointing): 2 toys. */
export function generateLevel2(seed: number = generateSeed()): GeneratedQuestion {
  return buildSingleCueQuestion(2, seed, "head-two-way", "Find the toy Teddy is looking at.");
}
