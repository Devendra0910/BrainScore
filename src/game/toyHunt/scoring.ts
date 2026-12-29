/**
 * Toy Hunt scoring engine — pure and UI-free so it can be unit tested and
 * recalibrated independent of any rendering layer.
 *
 * Matches section 8 of the spec exactly, generalised over config:
 *
 *   effectiveTime = min(maxDurationSec, T + incorrectPenaltySec * E)
 *   remainingTime = max(0, maxDurationSec - effectiveTime)
 *   baseScore     = pointsPerLevel * L
 *   timePenalty   = effectiveTime / timePenaltyDivisor
 *   finalScore    = max(0, baseScore - timePenalty)
 *
 * With the default config (maxDurationSec=90, incorrectPenaltySec=5,
 * pointsPerLevel=10, timePenaltyDivisor=5) this reproduces every example in
 * the spec (section 8), e.g. 10 levels/30s/0 errors -> 94.00.
 */

import type { ToyHuntScoreBreakdown } from "./types";

export const SCORING_ALGORITHM_VERSION = "1.0.0";

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export interface ComputeToyHuntScoreInput {
  /** L: number of correctly completed levels, 0-10. */
  levelsCompleted: number;
  /** T: actual elapsed time in seconds. */
  elapsedSeconds: number;
  /** E: number of incorrect selections. */
  incorrectSelections: number;
  maxDurationSec?: number;
  incorrectPenaltySec?: number;
  pointsPerLevel?: number;
  timePenaltyDivisor?: number;
}

export function computeToyHuntScore({
  levelsCompleted,
  elapsedSeconds,
  incorrectSelections,
  maxDurationSec = 90,
  incorrectPenaltySec = 5,
  pointsPerLevel = 10,
  timePenaltyDivisor = 5,
}: ComputeToyHuntScoreInput): ToyHuntScoreBreakdown {
  const effectiveTimeSec = Math.min(
    maxDurationSec,
    elapsedSeconds + incorrectPenaltySec * incorrectSelections,
  );
  const remainingTimeSec = Math.max(0, maxDurationSec - effectiveTimeSec);
  const baseScore = pointsPerLevel * levelsCompleted;
  const timePenalty = effectiveTimeSec / timePenaltyDivisor;
  const finalScore = Math.max(0, baseScore - timePenalty);

  return {
    effectiveTimeSec: round2(effectiveTimeSec),
    remainingTimeSec: round2(remainingTimeSec),
    baseScore: round2(baseScore),
    timePenalty: round2(timePenalty),
    finalScore: round2(finalScore),
  };
}

/**
 * Live countdown value during play: shrinks continuously with real elapsed
 * time, and jumps down by `incorrectPenaltySec` the instant a wrong
 * selection is made (never resets between levels).
 */
export function computeLiveRemainingSeconds({
  elapsedSeconds,
  incorrectSelections,
  maxDurationSec = 90,
  incorrectPenaltySec = 5,
}: {
  elapsedSeconds: number;
  incorrectSelections: number;
  maxDurationSec?: number;
  incorrectPenaltySec?: number;
}): number {
  const effectiveTimeSec = Math.min(
    maxDurationSec,
    elapsedSeconds + incorrectPenaltySec * incorrectSelections,
  );
  return Math.max(0, maxDurationSec - effectiveTimeSec);
}
