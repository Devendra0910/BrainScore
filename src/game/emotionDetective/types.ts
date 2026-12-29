/** Core type definitions for the Emotion Detective (Q5) emotion recognition game. */

export type EmotionKind =
  | "happiness"
  | "sadness"
  | "anger"
  | "fear"
  | "surprise"
  | "disgust"
  | "neutral"
  | "disappointment"
  | "excitement"
  | "confusion";

/** Neutral only ever uses "moderate" — it has no intensity variation. */
export type Intensity = "mild" | "moderate" | "strong";

export type HairStyle = "short" | "long" | "curly" | "bald" | "ponytail" | "bun" | "afro" | "buzz";
export type FaceShape = "round" | "oval" | "square" | "heart";

export interface CharacterAppearance {
  id: string;
  skinTone: string;
  hairStyle: HairStyle;
  hairColor: string;
  faceShape: FaceShape;
}

export type CognitiveSubdomain = "recognition" | "discrimination" | "understanding";

export interface FaceOption {
  characterId: string;
  emotion: EmotionKind;
  intensity: Intensity;
}

export type PromptKind = "reference-face" | "scenario" | "none";

/** Rendering context for scenario-based prompts (levels 9-10) — which
 * character(s) play the scene and, for level 9, which side is the target. */
export interface ScenarioContext {
  leftCharacterId?: string;
  rightCharacterId?: string;
  targetSide?: "left" | "right";
  characterId?: string;
}

export interface GeneratedQuestion {
  id: string;
  level: number;
  subdomain: CognitiveSubdomain;
  seed: number;
  instructionText: string;
  promptKind: PromptKind;
  /** Only set when promptKind === "reference-face" (level 6). */
  referenceFace: FaceOption | null;
  /** Only set when promptKind === "scenario" (levels 9-10). */
  scenarioId: string | null;
  scenarioContext: ScenarioContext | null;
  options: FaceOption[];
  correctOptionIndex: number;
  explanation: string;
}

export type GamePhase = "start" | "practice" | "playing" | "results";

export type CompletionStatus = "completed_all_levels" | "timeout" | "interrupted";

export interface EmotionDetectiveConfig {
  gameVersion: string;
  assetVersion: string;
  totalDurationSec: number;
  totalLevels: number;
  pointsPerLevel: number;
  maxScore: number;
  language: string;
}

export interface AnswerEvent {
  questionId: string;
  selectedOptionIndex: number;
  correct: boolean;
  timestamp: string;
  responseTimeMs: number;
}

export interface QuestionAttemptData {
  questionId: string;
  level: number;
  subdomain: CognitiveSubdomain;
  targetEmotion: EmotionKind;
  distractorEmotions: EmotionKind[];
  characterIds: string[];
  expressionIntensity: Intensity;
  scenarioId: string | null;
  generationSeed: number;
  answerOptionOrder: number[];
  correctAnswerIndex: number;
  selectedAnswerIndex: number | null;
  wasCorrect: boolean | null;
  questionDisplayedAt: string;
  instructionAudioDurationMs: number;
  answeredAt: string | null;
  responseTimeMs: number | null;
}

export type DeviceType = "tablet" | "mobile" | "desktop" | "unknown";

export interface SubdomainScore {
  correct: number;
  attempted: number;
  /** correct / fixed subdomain size * 100 (spec section 10) — always a
   * number since the denominator is a fixed constant, never "attempted". */
  scorePercent: number;
}

export interface EmotionDetectiveAttemptData {
  attemptId: string;
  participantId: string;
  ageMonths: number;
  assessmentVersion: string;
  assetVersion: string;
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
  recognitionScore: SubdomainScore;
  discriminationScore: SubdomainScore;
  understandingScore: SubdomainScore;
  responseAccuracy: number | null;
  totalElapsedTimeMs: number;
  completionStatus: CompletionStatus;
  wasInterrupted: boolean;

  questions: QuestionAttemptData[];
}
