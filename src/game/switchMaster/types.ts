/** Core type definitions for the Switch Master (Q6) cognitive flexibility game. */

export type SortRule = "colour" | "shape" | "size";

/** Each attribute is binary (spec section 6): 0/1 map to the two values of
 * that attribute — colour: red/blue, shape: circle/square, size: small/large. */
export type BitValue = 0 | 1;

export interface ObjectAttributes {
  colour: BitValue;
  shape: BitValue;
  size: BitValue;
}

export type TrialType = "initial" | "switch" | "maintenance";

/** A single pre-generated, validated trial (spec section 16: all 20 are
 * generated and validated before the scored timer starts). */
export interface GeneratedQuestion {
  id: string;
  questionNumber: number;
  activeRule: SortRule;
  previousRule: SortRule | null;
  trialType: TrialType;
  target: ObjectAttributes;
  /** The stable canonical reference pair (spec section 8) — index 0 is
   * always the "A" identity, index 1 the complementary "B" identity,
   * independent of their on-screen left/right position. */
  references: [ObjectAttributes, ObjectAttributes];
  /** Maps each displayed option position to a references[] index — i.e.
   * answerOptionOrder[0] tells you which reference identity is shown first
   * (left). This is the left/right randomisation (spec section 8). */
  answerOptionOrder: [0 | 1, 0 | 1];
  /** Displayed option objects, already in on-screen left/right order. */
  options: [ObjectAttributes, ObjectAttributes];
  /** Index into `options` (0 or 1) that is correct under activeRule. */
  correctOptionIndex: 0 | 1;
  /** Index into `options` that would have been correct under previousRule,
   * or null for the first (initial) trial. */
  previousRuleOptionIndex: 0 | 1 | null;
  /** True only for switch trials where the previous and current rule would
   * have produced different answers (spec section 10). */
  isConflictTrial: boolean;
  instructionText: string;
}

export type GamePhase = "start" | "practice" | "playing" | "results";

export type CompletionStatus = "completed_all_questions" | "timeout" | "interrupted";

export interface SwitchMasterConfig {
  gameVersion: string;
  questionGeneratorVersion: string;
  totalDurationSec: number;
  totalQuestions: number;
  pointsPerCorrect: number;
  maxScore: number;
  language: string;
  /** Renders colour-coded objects with an additional texture cue so the
   * colour rule doesn't rely on hue alone (spec section 6). */
  colorblindMode: boolean;
}

export interface RuleSequenceEntry {
  questionNumber: number;
  rule: SortRule;
}

export interface AnswerEvent {
  questionId: string;
  selectedOptionIndex: number;
  correct: boolean;
  timestamp: string;
  responseTimeMs: number;
}

/** Per-question record merging the static generated question with the
 * player's response (spec section 15, "Question-level data"). */
export interface QuestionAttemptData {
  questionId: string;
  questionNumber: number;
  activeRule: SortRule;
  previousRule: SortRule | null;
  target: ObjectAttributes;
  references: [ObjectAttributes, ObjectAttributes];
  answerOptionOrder: [0 | 1, 0 | 1];
  correctAnswerIndex: 0 | 1;
  previousRuleAnswerIndex: 0 | 1 | null;
  selectedAnswerIndex: number | null;
  wasCorrect: boolean | null;
  isInitialTrial: boolean;
  isSwitchTrial: boolean;
  isMaintenanceTrial: boolean;
  isConflictTrial: boolean;
  isPreviousRuleError: boolean;
  ruleCueDisplayedAt: string;
  targetDisplayedAt: string;
  answeredAt: string | null;
  responseTimeMs: number | null;
  instructionAudioDurationMs: number;
}

export type DeviceType = "tablet" | "mobile" | "desktop" | "unknown";

export interface RuleAccuracyDatum {
  rule: SortRule;
  attempted: number;
  correct: number;
  accuracy: number | null;
}

export interface SwitchMasterAttemptData {
  attemptId: string;
  participantId: string;
  ageMonths: number;
  assessmentVersion: string;
  questionGeneratorVersion: string;
  randomizationSeed: number;
  language: string;
  timestamp: string;
  deviceType: DeviceType;
  viewportWidthPx: number;
  viewportHeightPx: number;

  questionsAttempted: number;
  correctAnswers: number;
  incorrectAnswers: number;
  unansweredQuestions: number;
  finalScore: number;

  overallAccuracy: number | null;
  switchAccuracy: number | null;
  maintenanceAccuracy: number | null;
  conflictSwitchAccuracy: number | null;
  nonConflictSwitchAccuracy: number | null;

  meanCorrectSwitchResponseTimeMs: number | null;
  meanCorrectMaintenanceResponseTimeMs: number | null;
  medianCorrectSwitchResponseTimeMs: number | null;
  medianCorrectMaintenanceResponseTimeMs: number | null;
  estimatedSwitchCostMs: number | null;

  previousRuleErrorCount: number;
  previousRuleErrorRate: number | null;
  attemptedConflictSwitchTrials: number;

  ruleAccuracy: RuleAccuracyDatum[];

  totalElapsedTimeMs: number;
  completionStatus: CompletionStatus;
  wasInterrupted: boolean;

  questions: QuestionAttemptData[];
}
