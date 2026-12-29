import type { ObjectAttributes, RuleSequenceEntry, SortRule, SwitchMasterConfig } from "./types";

export const DEFAULT_SWITCH_MASTER_CONFIG: SwitchMasterConfig = {
  gameVersion: "1.0.0",
  questionGeneratorVersion: "1.0.0",
  totalDurationSec: 60,
  totalQuestions: 20,
  pointsPerCorrect: 5,
  maxScore: 100,
  language: "en",
  colorblindMode: false,
};

export function mergeConfig(overrides?: Partial<SwitchMasterConfig>): SwitchMasterConfig {
  if (!overrides) return DEFAULT_SWITCH_MASTER_CONFIG;
  return { ...DEFAULT_SWITCH_MASTER_CONFIG, ...overrides };
}

/** Spec section 7 — the initial 20-question rule sequence: 1 initial trial,
 * 9 maintenance trials, 10 switch trials. Kept as data (not derived) so it
 * stays configurable for future scientific calibration. */
export const DEFAULT_RULE_SEQUENCE: RuleSequenceEntry[] = [
  { questionNumber: 1, rule: "colour" },
  { questionNumber: 2, rule: "colour" },
  { questionNumber: 3, rule: "colour" },
  { questionNumber: 4, rule: "colour" },
  { questionNumber: 5, rule: "shape" },
  { questionNumber: 6, rule: "shape" },
  { questionNumber: 7, rule: "shape" },
  { questionNumber: 8, rule: "shape" },
  { questionNumber: 9, rule: "colour" },
  { questionNumber: 10, rule: "colour" },
  { questionNumber: 11, rule: "shape" },
  { questionNumber: 12, rule: "shape" },
  { questionNumber: 13, rule: "size" },
  { questionNumber: 14, rule: "size" },
  { questionNumber: 15, rule: "colour" },
  { questionNumber: 16, rule: "size" },
  { questionNumber: 17, rule: "shape" },
  { questionNumber: 18, rule: "colour" },
  { questionNumber: 19, rule: "shape" },
  { questionNumber: 20, rule: "size" },
];

/** Spec section 10 — of the 10 switch trials in DEFAULT_RULE_SEQUENCE
 * (questions 5, 9, 11, 13, 15, 16, 17, 18, 19, 20), these 5 are deliberately
 * designated conflict trials and the remaining 5 non-conflict, rather than
 * relying on random sampling to hit the suggested 5/5 balance. */
export const DEFAULT_CONFLICT_SWITCH_QUESTION_NUMBERS: number[] = [5, 11, 15, 17, 19];

/** Spec section 8 — the initial prototype's stable reference pair: a small
 * red circle and its complement, a large blue square. */
export const DEFAULT_REFERENCE_A: ObjectAttributes = { colour: 0, shape: 0, size: 0 };

export const PRACTICE_RULE_ORDER: SortRule[] = ["colour", "shape", "size"];

export const RULE_INSTRUCTION_TEXT: Record<SortRule, string> = {
  colour: "Match by colour!",
  shape: "Match by shape!",
  size: "Match by size!",
};

export const RULE_LABEL: Record<SortRule, string> = {
  colour: "Colour",
  shape: "Shape",
  size: "Size",
};
