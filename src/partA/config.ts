import type { DomainDefinition, DomainId } from "./types";

/**
 * The 6 domains of the Part A parent questionnaire, in the order they're
 * presented. Each domain has exactly 5 sample items — see questions.ts.
 */
export const DOMAINS: DomainDefinition[] = [
  { id: "communication_language", label: "Communication and Language" },
  { id: "social_interaction", label: "Social Interaction" },
  { id: "emotional_regulation", label: "Emotional Regulation" },
  { id: "sensory_processing", label: "Sensory Processing" },
  { id: "behavioural_flexibility", label: "Behavioural Flexibility" },
  { id: "daily_living_skills", label: "Daily Living Skills" },
];

export const DOMAIN_LABEL: Record<DomainId, string> = Object.fromEntries(
  DOMAINS.map((d) => [d.id, d.label]),
) as Record<DomainId, string>;

export const ITEMS_PER_DOMAIN = 5;
export const MAX_SCORE_PER_ITEM = 2;
export const MAX_SCORE_PER_DOMAIN = ITEMS_PER_DOMAIN * MAX_SCORE_PER_ITEM;

export const ANSWER_LABELS: Record<0 | 1 | 2, string> = {
  0: "Not true",
  1: "Somewhat true",
  2: "Very true",
};
