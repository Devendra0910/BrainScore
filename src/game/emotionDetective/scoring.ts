import type { CognitiveSubdomain, QuestionAttemptData, SubdomainScore } from "./types";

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

const SUBDOMAIN_SIZE: Record<CognitiveSubdomain, number> = {
  recognition: 5,
  discrimination: 3,
  understanding: 2,
};

/** Matches spec section 10's formulas exactly: each subdomain score divides
 * by its fixed question count (5 / 3 / 2), not by how many were attempted —
 * an incomplete attempt naturally scores lower rather than being excluded. */
export function computeSubdomainScore(
  questions: QuestionAttemptData[],
  subdomain: CognitiveSubdomain,
): SubdomainScore {
  const inSubdomain = questions.filter((q) => q.subdomain === subdomain);
  const attempted = inSubdomain.filter((q) => q.selectedAnswerIndex !== null).length;
  const correct = inSubdomain.filter((q) => q.wasCorrect === true).length;
  const scorePercent = (correct / SUBDOMAIN_SIZE[subdomain]) * 100;
  return { correct, attempted, scorePercent };
}
