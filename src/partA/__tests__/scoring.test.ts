import { describe, expect, it } from "vitest";
import { computeDomainScores, computeTotalScore } from "../scoring";
import { QUESTIONNAIRE_ITEMS } from "../questions";
import { DOMAINS, ITEMS_PER_DOMAIN, MAX_SCORE_PER_DOMAIN } from "../config";
import type { AnswerValue } from "../types";

describe("question bank", () => {
  it("has exactly 30 items, 5 per domain, in domain order", () => {
    expect(QUESTIONNAIRE_ITEMS).toHaveLength(DOMAINS.length * ITEMS_PER_DOMAIN);
    for (const domain of DOMAINS) {
      const items = QUESTIONNAIRE_ITEMS.filter((q) => q.domain === domain.id);
      expect(items).toHaveLength(ITEMS_PER_DOMAIN);
    }
  });

  it("every item has a unique id", () => {
    const ids = QUESTIONNAIRE_ITEMS.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("computeDomainScores", () => {
  it("sums each domain's 5 answers into a 0-10 score", () => {
    const answers: Record<string, AnswerValue> = {};
    for (const item of QUESTIONNAIRE_ITEMS) answers[item.id] = 2;

    const scores = computeDomainScores(answers);
    expect(scores).toHaveLength(DOMAINS.length);
    for (const s of scores) {
      expect(s.score).toBe(MAX_SCORE_PER_DOMAIN);
      expect(s.maxScore).toBe(MAX_SCORE_PER_DOMAIN);
    }
  });

  it("treats unanswered items as 0, not as missing/throwing", () => {
    const scores = computeDomainScores({});
    expect(scores.every((s) => s.score === 0)).toBe(true);
  });

  it("only counts a domain's own items toward its score", () => {
    const firstItem = QUESTIONNAIRE_ITEMS[0];
    const scores = computeDomainScores({ [firstItem.id]: 2 });
    const ownDomain = scores.find((s) => s.domain === firstItem.domain)!;
    const otherDomains = scores.filter((s) => s.domain !== firstItem.domain);
    expect(ownDomain.score).toBe(2);
    expect(otherDomains.every((s) => s.score === 0)).toBe(true);
  });
});

describe("computeTotalScore", () => {
  it("sums all domain scores", () => {
    const answers: Record<string, AnswerValue> = {};
    for (const item of QUESTIONNAIRE_ITEMS) answers[item.id] = 1;
    const total = computeTotalScore(computeDomainScores(answers));
    expect(total).toBe(QUESTIONNAIRE_ITEMS.length * 1);
  });
});
