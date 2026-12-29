import { generateSeed } from "../random";
import type { GeneratedQuestion } from "../types";
import { buildSingleCueQuestion } from "./shared";

/** Level 1 — pointing gesture: 2 toys, Teddy points (and faces) the target. */
export function generateLevel1(seed: number = generateSeed()): GeneratedQuestion {
  return buildSingleCueQuestion(1, seed, "pointing", "Find the toy Teddy is pointing at.");
}
