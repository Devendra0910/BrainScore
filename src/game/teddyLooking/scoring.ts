/** Pure scoring functions — kept separate from game state so they're trivially testable. */

export function computeFinalScore({
  correctAnswers,
  pointsPerLevel = 10,
}: {
  correctAnswers: number;
  pointsPerLevel?: number;
}): number {
  return correctAnswers * pointsPerLevel;
}

export function computeAccuracy({
  correctAnswers,
  questionsAttempted,
}: {
  correctAnswers: number;
  questionsAttempted: number;
}): number | null {
  if (questionsAttempted <= 0) return null;
  return (correctAnswers / questionsAttempted) * 100;
}
