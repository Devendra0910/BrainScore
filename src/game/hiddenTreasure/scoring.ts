import { isHorizontalLayout } from "./config";
import type { LevelAttemptData } from "./types";

export function computeFinalScore({
  correctAnswers,
  pointsPerCorrect = 10,
}: {
  correctAnswers: number;
  pointsPerCorrect?: number;
}): number {
  return correctAnswers * pointsPerCorrect;
}

export function computeAccuracy({ correct, attempted }: { correct: number; attempted: number }): number | null {
  if (attempted <= 0) return null;
  return (correct / attempted) * 100;
}

/** Spec section 13 — average response time across *correct* answers only. */
export function computeAverageCorrectResponseTime(levels: LevelAttemptData[]): number | null {
  const times = levels
    .filter((l) => l.completionStatus === "correct" && l.responseLatencyMs !== null)
    .map((l) => l.responseLatencyMs as number);
  if (times.length === 0) return null;
  return times.reduce((sum, v) => sum + v, 0) / times.length;
}

export interface LayoutSubscore {
  correct: number;
  attempted: number;
  accuracy: number | null;
}

export interface LayoutSubscores {
  horizontal: LayoutSubscore;
  twoDimensional: LayoutSubscore;
}

/** Spec section 13 — "separate horizontal-layout performance from two-
 * dimensional-layout performance for exploratory analysis" (not an
 * independently validated subscale — purely descriptive). */
export function computeLayoutSubscores(levels: LevelAttemptData[]): LayoutSubscores {
  const horizontalLevels = levels.filter((l) => isHorizontalLayout({ rows: l.rows }));
  const twoDLevels = levels.filter((l) => !isHorizontalLayout({ rows: l.rows }));

  const toSubscore = (group: LevelAttemptData[]): LayoutSubscore => {
    const attempted = group.filter((l) => l.completionStatus !== "unanswered").length;
    const correct = group.filter((l) => l.completionStatus === "correct").length;
    return { correct, attempted, accuracy: computeAccuracy({ correct, attempted }) };
  };

  return {
    horizontal: toSubscore(horizontalLevels),
    twoDimensional: toSubscore(twoDLevels),
  };
}
