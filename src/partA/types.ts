/** Core type definitions for Part A — the parent/caregiver questionnaire. */

export type DomainId =
  | "communication_language"
  | "social_interaction"
  | "emotional_regulation"
  | "sensory_processing"
  | "behavioural_flexibility"
  | "daily_living_skills";

export interface DomainDefinition {
  id: DomainId;
  label: string;
}

/** 0 = "Not true", 1 = "Somewhat true", 2 = "Very true" — every item is
 * phrased as a typical/expected behaviour, so a higher score always means
 * the parent reports it happens more often/more reliably. */
export type AnswerValue = 0 | 1 | 2;

export interface QuestionnaireItem {
  id: string;
  domain: DomainId;
  text: string;
}

export interface DomainScore {
  domain: DomainId;
  label: string;
  /** Sum of this domain's 5 item scores, 0-10. */
  score: number;
  maxScore: number;
}

export type ParentQuestionnairePhase = "start" | "answering" | "results";

export interface ParentQuestionnaireAttemptData {
  attemptId: string;
  participantId: string;
  timestamp: string;
  /** Raw answer per item, in question order. */
  answers: Record<string, AnswerValue>;
  domainScores: DomainScore[];
  totalScore: number;
  maxTotalScore: number;
}
