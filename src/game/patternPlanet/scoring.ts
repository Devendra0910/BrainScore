/**
 * Pattern Planet scoring — pure and UI-free. Matches section 7 of the spec
 * exactly: equal weighting across all 10 levels, no direct penalty for
 * incorrect answers (they're already bounded by the two-life system), no
 * separate speed penalty (speed is rewarded indirectly via more levels
 * completed within the fixed 60s window).
 */

export const SCORING_ALGORITHM_VERSION = "1.0.0";

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export interface ComputePatternScoreInput {
  levelsCompleted: number;
  pointsPerLevel?: number;
}

export function computeFinalScore({
  levelsCompleted,
  pointsPerLevel = 10,
}: ComputePatternScoreInput): number {
  return round2(levelsCompleted * pointsPerLevel);
}

export interface ComputeAccuracyInput {
  correctAnswers: number;
  totalAttempts: number;
}

export function computeAccuracy({
  correctAnswers,
  totalAttempts,
}: ComputeAccuracyInput): number | null {
  if (totalAttempts <= 0) return null;
  return round2((correctAnswers / totalAttempts) * 100);
}
