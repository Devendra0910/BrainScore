import { DEFAULT_CONFLICT_SWITCH_QUESTION_NUMBERS, DEFAULT_RULE_SEQUENCE } from "./config";
import { getCorrectAnswer, objectConfigId } from "./objects";
import type { GeneratedQuestion, RuleSequenceEntry } from "./types";

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/** Spec section 16 — per-question structural checks. */
export function validateQuestion(q: GeneratedQuestion): ValidationResult {
  const errors: string[] = [];

  if (q.options.length !== 2) {
    errors.push(`Expected 2 options, got ${q.options.length}`);
  }

  for (const attr of ["colour", "shape", "size"] as const) {
    if (q.options[0][attr] === q.options[1][attr]) {
      errors.push(`Reference objects must differ on every attribute — both share ${attr}`);
    }
  }

  try {
    const recomputed = getCorrectAnswer(q.target, q.options, q.activeRule);
    if (recomputed !== q.correctOptionIndex) {
      errors.push(
        `correctOptionIndex ${q.correctOptionIndex} does not match the active rule (expected ${recomputed})`,
      );
    }
  } catch {
    errors.push("Target does not have exactly one matching option under the active rule");
  }

  if (q.previousRule) {
    try {
      const recomputedPrev = getCorrectAnswer(q.target, q.options, q.previousRule);
      if (recomputedPrev !== q.previousRuleOptionIndex) {
        errors.push("previousRuleOptionIndex does not match the previous rule's correct answer");
      }
    } catch {
      errors.push("Target does not have exactly one matching option under the previous rule");
    }
  } else if (q.previousRuleOptionIndex !== null) {
    errors.push("previousRuleOptionIndex must be null when there is no previous rule");
  }

  const expectedConflict =
    q.trialType === "switch" && q.previousRuleOptionIndex !== null && q.previousRuleOptionIndex !== q.correctOptionIndex;
  if (q.isConflictTrial !== expectedConflict) {
    errors.push(`isConflictTrial (${q.isConflictTrial}) does not match recomputed value (${expectedConflict})`);
  }

  if (!q.instructionText.trim()) errors.push("instructionText is empty");

  return { valid: errors.length === 0, errors };
}

export interface SequenceValidationOptions {
  ruleSequence?: RuleSequenceEntry[];
  conflictSwitchQuestionNumbers?: number[];
  /** Minimum distinct target configurations (out of 8) required across the
   * sequence — a soft "sufficiently varied" check (spec section 16). */
  minDistinctTargets?: number;
  /** Correct answer position (0 vs 1) must land within this fraction of 50%. */
  positionBalanceTolerance?: number;
}

/** Spec section 16 — whole-sequence checks: intended rule progression is
 * preserved, conflict/non-conflict distribution matches the configuration,
 * and answer positions / target variety aren't pathologically skewed. */
export function validateSequence(
  questions: GeneratedQuestion[],
  options: SequenceValidationOptions = {},
): ValidationResult {
  const ruleSequence = options.ruleSequence ?? DEFAULT_RULE_SEQUENCE;
  const conflictSwitchQuestionNumbers = options.conflictSwitchQuestionNumbers ?? DEFAULT_CONFLICT_SWITCH_QUESTION_NUMBERS;
  const minDistinctTargets = options.minDistinctTargets ?? 5;
  const positionBalanceTolerance = options.positionBalanceTolerance ?? 0.25;

  const errors: string[] = [];

  if (questions.length !== ruleSequence.length) {
    errors.push(`Expected ${ruleSequence.length} questions, got ${questions.length}`);
  }

  for (let i = 0; i < Math.min(questions.length, ruleSequence.length); i++) {
    if (questions[i].activeRule !== ruleSequence[i].rule) {
      errors.push(`Question ${i + 1} has rule ${questions[i].activeRule}, expected ${ruleSequence[i].rule}`);
    }
  }

  for (const q of questions) {
    const r = validateQuestion(q);
    if (!r.valid) errors.push(...r.errors.map((e) => `Q${q.questionNumber}: ${e}`));
  }

  const switchTrials = questions.filter((q) => q.trialType === "switch");
  const conflictTrials = switchTrials.filter((q) => q.isConflictTrial);
  const nonConflictTrials = switchTrials.filter((q) => !q.isConflictTrial);
  if (conflictTrials.length !== conflictSwitchQuestionNumbers.length) {
    errors.push(`Expected ${conflictSwitchQuestionNumbers.length} conflict switch trials, got ${conflictTrials.length}`);
  }
  if (nonConflictTrials.length !== switchTrials.length - conflictSwitchQuestionNumbers.length) {
    errors.push(`Unexpected non-conflict switch trial count: ${nonConflictTrials.length}`);
  }

  const correctAtZero = questions.filter((q) => q.correctOptionIndex === 0).length;
  const fraction = questions.length > 0 ? correctAtZero / questions.length : 0.5;
  if (Math.abs(fraction - 0.5) > positionBalanceTolerance) {
    errors.push(`Correct answer position is unbalanced: ${(fraction * 100).toFixed(0)}% at position 0`);
  }

  const distinctTargets = new Set(questions.map((q) => objectConfigId(q.target))).size;
  if (distinctTargets < minDistinctTargets) {
    errors.push(`Only ${distinctTargets} distinct target configurations used, expected at least ${minDistinctTargets}`);
  }

  return { valid: errors.length === 0, errors };
}

export function generateValidatedSequence(
  factory: (seed: number) => GeneratedQuestion[],
  initialSeed: number,
  nextSeed: () => number,
  validationOptions: SequenceValidationOptions = {},
  maxAttempts = 25,
): { seed: number; questions: GeneratedQuestion[] } {
  let seed = initialSeed;
  let lastErrors: string[] = [];
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const questions = factory(seed);
    const result = validateSequence(questions, validationOptions);
    if (result.valid) return { seed, questions };
    lastErrors = result.errors;
    seed = nextSeed();
  }
  throw new Error(`Failed to generate a valid question sequence after ${maxAttempts} attempts: ${lastErrors.join("; ")}`);
}
