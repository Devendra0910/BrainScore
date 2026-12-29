import { generateSeed } from "../random";
import type { GeneratedQuestion } from "../types";
import { buildSingleCueQuestion } from "./shared";

/** Level 5 — diagonal eye gaze: 4 diagonal toy positions. */
export function generateLevel5(seed: number = generateSeed()): GeneratedQuestion {
  return buildSingleCueQuestion(5, seed, "gaze-diagonal", "Find the toy Teddy is looking at.");
}
