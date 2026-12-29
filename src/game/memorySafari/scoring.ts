/**
 * Memory Safari scoring engine.
 *
 * Deliberately pure and UI-free so it can be unit tested and recalibrated
 * independent of any rendering layer.
 *
 * Per-subtest formula (C = correct count, N = target count, T = recognition
 * time in seconds clamped 0-60):
 *
 *   Score = (C / N) * [80 + 20 * (1 - T / 60)]
 *         = (C / N) * (100 - T / 3)
 *
 * Accuracy carries 80% weight; speed carries 20% weight, itself scaled by
 * accuracy so fast-but-wrong answers can't outscore slow-but-right ones.
 *
 * Final Memory BrainScore = w1 * S(Q1.1) + w2 * S(Q1.2), weights configurable
 * (default 0.8 / 0.2) via SubtestConfig.weight.
 */

import type { SubtestScore } from "./types";

export const SCORING_ALGORITHM_VERSION = "1.0.0";
export const MAX_RECOGNITION_SECONDS = 60;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export interface ComputeSubtestScoreInput {
  /** Number of correctly identified target animals. */
  correctCount: number;
  /** Total number of target animals in this subtest (5 or 10). */
  totalTargets: number;
  /** Recognition time in seconds. Pass the full cap if the timer expired. */
  recognitionTimeSeconds: number;
  /** Max recognition duration in seconds for this subtest (defaults to 60). */
  maxRecognitionSeconds?: number;
}

export function computeSubtestScore({
  correctCount,
  totalTargets,
  recognitionTimeSeconds,
  maxRecognitionSeconds = MAX_RECOGNITION_SECONDS,
}: ComputeSubtestScoreInput): SubtestScore {
  const C = clamp(correctCount, 0, totalTargets);
  const T = clamp(recognitionTimeSeconds, 0, maxRecognitionSeconds);
  const accuracyRatio = totalTargets > 0 ? C / totalTargets : 0;
  const timeRatio = maxRecognitionSeconds > 0 ? T / maxRecognitionSeconds : 0;

  const accuracyScore = accuracyRatio * 80;
  const speedScore = accuracyRatio * 20 * (1 - timeRatio);
  // accuracyScore + speedScore is algebraically identical to
  // accuracyRatio * (100 - T/3) under the default 60s cap, and stays
  // correct if maxRecognitionSeconds is ever recalibrated.
  const finalScore = accuracyScore + speedScore;

  return {
    accuracyPercentage: round2(accuracyRatio * 100),
    accuracyScore: round2(accuracyScore),
    speedScore: round2(speedScore),
    finalScore: round2(finalScore),
  };
}

export interface CombineMemoryBrainScoreInput {
  q1_1Score: number;
  q1_1Weight: number;
  q1_2Score: number;
  q1_2Weight: number;
}

/** Combines the two subtest scores into the final weighted Memory BrainScore. */
export function computeMemoryBrainScore({
  q1_1Score,
  q1_1Weight,
  q1_2Score,
  q1_2Weight,
}: CombineMemoryBrainScoreInput): number {
  return round2(q1_1Score * q1_1Weight + q1_2Score * q1_2Weight);
}
