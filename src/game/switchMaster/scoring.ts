import { SORT_RULES } from "./objects";
import type { QuestionAttemptData, RuleAccuracyDatum, SortRule } from "./types";

export function computeFinalScore({
  correctAnswers,
  pointsPerCorrect = 5,
}: {
  correctAnswers: number;
  pointsPerCorrect?: number;
}): number {
  return correctAnswers * pointsPerCorrect;
}

export function computeAccuracy({
  correct,
  attempted,
}: {
  correct: number;
  attempted: number;
}): number | null {
  if (attempted <= 0) return null;
  return (correct / attempted) * 100;
}

function groupAccuracy(
  questions: QuestionAttemptData[],
  predicate: (q: QuestionAttemptData) => boolean,
): number | null {
  const group = questions.filter(predicate);
  const attempted = group.filter((q) => q.selectedAnswerIndex !== null).length;
  const correct = group.filter((q) => q.wasCorrect === true).length;
  return computeAccuracy({ correct, attempted });
}

/** Overall accuracy (spec section 13.A). */
export function computeOverallAccuracy(questions: QuestionAttemptData[]): number | null {
  const attempted = questions.filter((q) => q.selectedAnswerIndex !== null).length;
  const correct = questions.filter((q) => q.wasCorrect === true).length;
  return computeAccuracy({ correct, attempted });
}

/** Switch-trial accuracy (spec section 13.B). */
export function computeSwitchAccuracy(questions: QuestionAttemptData[]): number | null {
  return groupAccuracy(questions, (q) => q.isSwitchTrial);
}

/** Maintenance-trial accuracy, excluding the initial trial (spec section 13.C). */
export function computeMaintenanceAccuracy(questions: QuestionAttemptData[]): number | null {
  return groupAccuracy(questions, (q) => q.isMaintenanceTrial);
}

/** Conflict-switch accuracy (spec section 13.D). */
export function computeConflictSwitchAccuracy(questions: QuestionAttemptData[]): number | null {
  return groupAccuracy(questions, (q) => q.isSwitchTrial && q.isConflictTrial);
}

/** Non-conflict-switch accuracy (spec section 13.E). */
export function computeNonConflictSwitchAccuracy(questions: QuestionAttemptData[]): number | null {
  return groupAccuracy(questions, (q) => q.isSwitchTrial && !q.isConflictTrial);
}

function mean(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = values.slice().sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

export interface SwitchCostResult {
  meanCorrectSwitchResponseTimeMs: number | null;
  meanCorrectMaintenanceResponseTimeMs: number | null;
  medianCorrectSwitchResponseTimeMs: number | null;
  medianCorrectMaintenanceResponseTimeMs: number | null;
  estimatedSwitchCostMs: number | null;
}

/** Spec section 13.F — mean/median response time of CORRECT trials only,
 * compared between switch and maintenance trials. Exploratory metric: the
 * progressive sequence confounds switching with trial order and fatigue. */
export function computeSwitchCost(questions: QuestionAttemptData[]): SwitchCostResult {
  const correctSwitchRts = questions
    .filter((q) => q.isSwitchTrial && q.wasCorrect === true && q.responseTimeMs !== null)
    .map((q) => q.responseTimeMs as number);
  const correctMaintenanceRts = questions
    .filter((q) => q.isMaintenanceTrial && q.wasCorrect === true && q.responseTimeMs !== null)
    .map((q) => q.responseTimeMs as number);

  const meanSwitch = mean(correctSwitchRts);
  const meanMaintenance = mean(correctMaintenanceRts);

  return {
    meanCorrectSwitchResponseTimeMs: meanSwitch,
    meanCorrectMaintenanceResponseTimeMs: meanMaintenance,
    medianCorrectSwitchResponseTimeMs: median(correctSwitchRts),
    medianCorrectMaintenanceResponseTimeMs: median(correctMaintenanceRts),
    estimatedSwitchCostMs: meanSwitch !== null && meanMaintenance !== null ? meanSwitch - meanMaintenance : null,
  };
}

/** Spec section 13.G — separate accuracy per sorting rule. */
export function computeRuleAccuracy(questions: QuestionAttemptData[]): RuleAccuracyDatum[] {
  return SORT_RULES.map((rule: SortRule) => {
    const inRule = questions.filter((q) => q.activeRule === rule);
    const attempted = inRule.filter((q) => q.selectedAnswerIndex !== null).length;
    const correct = inRule.filter((q) => q.wasCorrect === true).length;
    return { rule, attempted, correct, accuracy: computeAccuracy({ correct, attempted }) };
  });
}

export interface PreviousRuleErrorResult {
  count: number;
  attemptedConflictSwitchTrials: number;
  rate: number | null;
}

/** Spec section 11/13.H — proportion of attempted conflict switch trials
 * where the (necessarily wrong, with only two options) response matches the
 * previous rule. Identifies perseveration-consistent responses; with only
 * two answer options it does not prove the previous rule was still active. */
export function computePreviousRuleErrors(questions: QuestionAttemptData[]): PreviousRuleErrorResult {
  const conflictTrials = questions.filter((q) => q.isSwitchTrial && q.isConflictTrial);
  const attemptedConflictSwitchTrials = conflictTrials.filter((q) => q.selectedAnswerIndex !== null).length;
  const count = conflictTrials.filter((q) => q.isPreviousRuleError).length;
  return {
    count,
    attemptedConflictSwitchTrials,
    rate: attemptedConflictSwitchTrials > 0 ? count / attemptedConflictSwitchTrials : null,
  };
}
