import { DOMAINS, MAX_SCORE_PER_DOMAIN } from "./config";
import { QUESTIONNAIRE_ITEMS } from "./questions";
import type { AnswerValue, DomainScore } from "./types";

/**
 * Sums each domain's 5 item answers into a 0-10 domain score. Kept
 * completely independent of Part B's game scoring — per design, Part A and
 * Part B never combine into one number without separate clinical
 * validation (see the disclaimer shown on the results screen).
 */
export function computeDomainScores(
  answers: Record<string, AnswerValue>,
): DomainScore[] {
  return DOMAINS.map((domain) => {
    const items = QUESTIONNAIRE_ITEMS.filter((q) => q.domain === domain.id);
    const score = items.reduce((sum, item) => sum + (answers[item.id] ?? 0), 0);
    return {
      domain: domain.id,
      label: domain.label,
      score,
      maxScore: MAX_SCORE_PER_DOMAIN,
    };
  });
}

export function computeTotalScore(domainScores: DomainScore[]): number {
  return domainScores.reduce((sum, d) => sum + d.score, 0);
}
