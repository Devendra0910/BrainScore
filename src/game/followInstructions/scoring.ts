import type { CognitiveSubdomain, ErrorClassification, QuestionAttemptData, QuestionCompletionStatus, SubdomainScore } from "./types";

/** Spec section 13 — exact sequence evaluation: same length, same objects,
 * same order. */
export function evaluateResponse(expected: string[], selected: string[]): boolean {
  return expected.length === selected.length && expected.every((id, index) => id === selected[index]);
}

/** Spec section 13 — a sequence error means every correct object was
 * selected (no omissions, no intrusions) but in the wrong order. */
export function isSequenceError(expected: string[], selected: string[]): boolean {
  const sameObjects =
    expected.length === selected.length &&
    new Set(selected).size === selected.length &&
    expected.every((id) => selected.includes(id));

  return sameObjects && !evaluateResponse(expected, selected);
}

/** How many of the expected objects were selected at all, regardless of order. */
export function countCorrectObjects(expected: string[], selected: string[]): number {
  return expected.filter((id) => selected.includes(id)).length;
}

/** How many selections landed in their exactly-correct position. */
export function countCorrectPositions(expected: string[], selected: string[]): number {
  let count = 0;
  for (let i = 0; i < Math.min(expected.length, selected.length); i++) {
    if (expected[i] === selected[i]) count += 1;
  }
  return count;
}

/** Spec section 14 — base error classification from the response pattern
 * alone. Levels needing a more specific category (attribute/spatial/
 * negation) refine this with `refineErrorClassification`. */
export function classifyError(
  expected: string[],
  selected: string[],
  completionStatus: QuestionCompletionStatus,
): ErrorClassification | null {
  if (completionStatus === "unanswered") return "unanswered";
  if (completionStatus === "incomplete") return "incomplete_response";
  if (evaluateResponse(expected, selected)) return null;
  if (isSequenceError(expected, selected)) return "sequence_error";
  return "object_selection_error";
}

const ATTRIBUTE_LEVELS = new Set([2, 3, 4, 8, 10]);

/** Refines a generic object-selection error into the more specific category
 * spec section 14 defines for levels that test a particular skill. */
export function refineErrorClassification(level: number, base: ErrorClassification | null): ErrorClassification | null {
  if (base !== "object_selection_error") return base;
  if (level === 5) return "spatial_error";
  if (level === 6) return "negation_error";
  if (ATTRIBUTE_LEVELS.has(level)) return "attribute_error";
  return base;
}

export function computeFinalScore({
  correctQuestions,
  pointsPerCorrect = 10,
}: {
  correctQuestions: number;
  pointsPerCorrect?: number;
}): number {
  return correctQuestions * pointsPerCorrect;
}

export function computeAccuracy({ correct, attempted }: { correct: number; attempted: number }): number | null {
  if (attempted <= 0) return null;
  return (correct / attempted) * 100;
}

const SUBDOMAIN_SIZE: Record<CognitiveSubdomain, number> = {
  object_attribute: 4,
  relational: 2,
  sequential: 4,
};

/** Spec section 15 — each subdomain score divides by its fixed level count
 * (4 / 2 / 4), not by how many were attempted, so an incomplete attempt
 * naturally scores lower rather than being excluded. */
export function computeSubdomainScore(questions: QuestionAttemptData[], subdomain: CognitiveSubdomain): SubdomainScore {
  const inSubdomain = questions.filter((q) => q.subdomain === subdomain);
  const attempted = inSubdomain.filter((q) => q.selections.length > 0).length;
  const correct = inSubdomain.filter((q) => q.correctness === true).length;
  const scorePercent = (correct / SUBDOMAIN_SIZE[subdomain]) * 100;
  return { correct, attempted, scorePercent };
}

function mean(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

/** Spec section 15 — average active response time across attempted questions. */
export function computeAverageResponseTime(questions: QuestionAttemptData[]): number | null {
  return mean(questions.map((q) => q.activeResponseTimeMs).filter((v): v is number => v !== null));
}

/** Spec section 15 — time from audio playback ending to the first selection. */
export function computeAverageFirstSelectionLatency(questions: QuestionAttemptData[]): number | null {
  const latencies: number[] = [];
  for (const q of questions) {
    if (q.audioEndAt && q.firstSelectionAt) {
      latencies.push(new Date(q.firstSelectionAt).getTime() - new Date(q.audioEndAt).getTime());
    }
  }
  return mean(latencies);
}

/** Spec section 15 — average gap between consecutive selections, across
 * every multi-step question that reached at least two selections. */
export function computeAverageInterSelectionTime(questions: QuestionAttemptData[]): number | null {
  const gaps: number[] = [];
  for (const q of questions) {
    for (let i = 1; i < q.selections.length; i++) {
      gaps.push(
        new Date(q.selections[i].timestamp).getTime() - new Date(q.selections[i - 1].timestamp).getTime(),
      );
    }
  }
  return mean(gaps);
}
