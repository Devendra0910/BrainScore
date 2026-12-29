/** Core type definitions for Follow My Instructions (Q7) comprehension game. */

export type Language = "en" | "hi" | "mr";

export type Localized = Record<Language, string>;

export type ObjectKind = "animal" | "toy" | "fruit" | "shape" | "ball" | "car";

export type ColourName = "red" | "blue" | "yellow" | "green";
export type SizeName = "small" | "medium" | "large";
export type ShapeName = "circle" | "square" | "triangle" | "rectangle" | "star" | "diamond";
export type SpatialRelation = "above" | "below" | "on" | "under" | "inside" | "outside";
export type SpatialRefName = "table" | "chair" | "box" | "basket" | "shelf" | "bed" | "cupboard" | "bag";

/** A single displayed, selectable object (spec section 10's structured
 * metadata) — identified by a stable `id`, never by screen position. */
export interface GameObject {
  id: string;
  kind: ObjectKind;
  /** Lookup key into the relevant icon/name registry — an animal id, toy
   * id, fruit id, "ball"/"car", or a ShapeName when kind === "shape". */
  refId: string;
  colour?: ColourName;
  size?: SizeName;
  shape?: ShapeName;
  /** Level 5 only — this object's relationship to the scene's reference object. */
  spatial?: { relation: SpatialRelation; referenceId: SpatialRefName };
}

export type CognitiveSubdomain = "object_attribute" | "relational" | "sequential";

export function subdomainForLevel(level: number): CognitiveSubdomain {
  if (level <= 4) return "object_attribute";
  if (level <= 6) return "relational";
  return "sequential";
}

/** A single pre-generated, validated trial (spec section 16: all ten are
 * generated and validated before the scored timer starts). */
export interface GeneratedQuestion {
  id: string;
  level: number;
  subdomain: CognitiveSubdomain;
  instructionTemplateId: string;
  instruction: Localized;
  objects: GameObject[];
  /** Display order of object ids — shuffled independently of generation
   * order (spec section 10: "displayed objects may be shuffled without
   * changing the expected sequence"). */
  objectPositions: string[];
  /** Object ids, in the order they must be selected. */
  expectedSequence: string[];
  requiredSelections: number;
  /** Level 5 only — which spatial reference object anchors the scene. */
  sceneReferenceId: SpatialRefName | null;
  explanation: string;
}

export type GamePhase = "start" | "practice" | "playing" | "results";

export type CompletionStatus = "completed_all_questions" | "timeout" | "interrupted";

export type QuestionCompletionStatus = "completed" | "incomplete" | "unanswered";

export type ErrorClassification =
  | "object_selection_error"
  | "attribute_error"
  | "spatial_error"
  | "negation_error"
  | "sequence_error"
  | "incomplete_response"
  | "unanswered";

export interface SelectionEvent {
  objectId: string;
  timestamp: string;
}

/** Per-question record merging the static generated question with the
 * player's response (spec section 18, "Question-level data"). */
export interface QuestionAttemptData {
  questionId: string;
  level: number;
  subdomain: CognitiveSubdomain;
  instructionTemplateId: string;
  instructionLanguage: Language;
  instructionText: string;
  objects: GameObject[];
  objectPositions: string[];
  expectedSequence: string[];
  requiredSelections: number;
  selections: SelectionEvent[];
  correctness: boolean | null;
  errorClassification: ErrorClassification | null;
  isSequenceError: boolean;
  correctObjectCount: number;
  correctPositionalCount: number;
  replayCount: number;
  replayDurationMs: number;
  questionDisplayedAt: string;
  audioStartAt: string | null;
  audioEndAt: string | null;
  firstSelectionAt: string | null;
  finalSelectionAt: string | null;
  activeResponseTimeMs: number | null;
  completionStatus: QuestionCompletionStatus;
}

export type DeviceType = "tablet" | "mobile" | "desktop" | "unknown";

export interface SubdomainScore {
  correct: number;
  attempted: number;
  /** correct / fixed subdomain size * 100 (spec section 15) — divides by a
   * fixed level count, not by how many were attempted. */
  scorePercent: number;
}

export interface FollowInstructionsConfig {
  gameVersion: string;
  questionGeneratorVersion: string;
  assetVersion: string;
  audioVersion: string;
  activeResponseTimeBudgetSec: number;
  totalLevels: number;
  pointsPerCorrect: number;
  maxScore: number;
  language: Language;
  allowReplayPerQuestion: number;
}

export interface FollowInstructionsAttemptData {
  attemptId: string;
  participantId: string;
  ageMonths: number;
  assessmentVersion: string;
  questionGeneratorVersion: string;
  assetVersion: string;
  audioVersion: string;
  language: Language;
  deviceType: DeviceType;
  viewportWidthPx: number;
  viewportHeightPx: number;
  randomizationSeed: number;

  questionsAttempted: number;
  questionsCompleted: number;
  correctQuestions: number;
  incorrectQuestions: number;
  incompleteQuestions: number;
  unansweredQuestions: number;
  finalScore: number;

  objectAttributeScore: SubdomainScore;
  relationalScore: SubdomainScore;
  sequentialScore: SubdomainScore;

  overallAccuracy: number | null;
  sequenceErrorCount: number;
  totalInstructionReplays: number;

  activeResponseTimeMs: number;
  totalElapsedTimeMs: number;
  completionStatus: CompletionStatus;
  wasInterrupted: boolean;

  questions: QuestionAttemptData[];
}
