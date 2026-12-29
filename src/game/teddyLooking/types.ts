/** Core type definitions for the Where Is Teddy Looking? (Q4) social attention game. */

export type SocialCueType =
  | "pointing"
  | "head-two-way"
  | "head-four-way"
  | "gaze-four-way"
  | "gaze-diagonal"
  | "gaze-six-way"
  | "gaze-eight-way"
  | "gaze-subtle"
  | "selective-attention"
  | "shared-attention";

export type BowTieColor = "orange" | "blue" | "none";

/** A fully-specified snapshot of one bear's pose. Every attribute listed in the
 * spec's "dynamically configurable" set lives here, so the SVG renderer never
 * needs a separate static image per gaze direction. */
export interface BearPose {
  characterId: string;
  /** Scene-space coordinates (0-1000 viewBox). */
  x: number;
  y: number;
  /** Scale multiplier, 1 = reference size. */
  size: number;
  /** -1 (fully left) .. 1 (fully right). */
  headYaw: number;
  /** -1 (fully down) .. 1 (fully up). */
  headPitch: number;
  /** Gaze angle in degrees (screen convention: 0=right, 90=down, atan2 range). */
  pupilDirectionDeg: number;
  /** 0..1 fraction of the eye socket's maximum safe pupil displacement. */
  pupilDisplacement: number;
  /** Arm-pointing angle in degrees, or null when the arm stays at rest. */
  armPointingDeg: number | null;
  bowTieColor: BowTieColor;
}

export interface ToyPlacement {
  toyId: string;
  name: string;
  asset: string;
  angleDeg: number;
  x: number;
  y: number;
}

export interface GeneratedQuestion {
  id: string;
  level: number;
  type: SocialCueType;
  seed: number;
  toys: ToyPlacement[];
  targetToyId: string;
  bears: BearPose[];
  /** Only meaningful for level 9 ("selective attention"): which bear's gaze the
   * player must follow. Null for every other level. */
  specifiedCharacterId: string | null;
  instructionText: string;
  explanation: string;
}

export type GamePhase = "start" | "practice" | "playing" | "results";

export type CompletionStatus = "completed_all_levels" | "timeout" | "interrupted";

export interface TeddyLookingConfig {
  gameVersion: string;
  assetVersion: string;
  totalDurationSec: number;
  totalLevels: number;
  pointsPerLevel: number;
  maxScore: number;
}

export interface AnswerEvent {
  questionId: string;
  selectedToyId: string;
  correct: boolean;
  timestamp: string;
  responseTimeMs: number;
}

export interface QuestionAttemptData {
  questionId: string;
  level: number;
  generationSeed: number;
  socialCueType: SocialCueType;
  numberOfToys: number;
  toyIds: string[];
  toyPositions: { toyId: string; angleDeg: number; x: number; y: number }[];
  targetToyId: string;
  selectedToyId: string | null;
  bearPositions: { characterId: string; x: number; y: number }[];
  headOrientation: { characterId: string; yaw: number; pitch: number }[];
  pupilDisplacement: { characterId: string; displacement: number }[];
  gazeDirectionDeg: { characterId: string; angleDeg: number }[];
  numberOfCharacters: number;
  specifiedCharacterId: string | null;
  wasCorrect: boolean | null;
  questionDisplayedAt: string;
  answeredAt: string | null;
  responseTimeMs: number | null;
}

export type DeviceType = "tablet" | "mobile" | "desktop" | "unknown";

export interface TeddyLookingAttemptData {
  attemptId: string;
  participantId: string;
  ageMonths: number;
  assessmentVersion: string;
  assetVersion: string;
  timestamp: string;
  deviceType: DeviceType;
  viewportWidthPx: number;
  viewportHeightPx: number;

  questionsAttempted: number;
  correctAnswers: number;
  incorrectAnswers: number;
  unansweredQuestions: number;
  finalScore: number;
  responseAccuracy: number | null;
  totalElapsedTimeMs: number;
  completionStatus: CompletionStatus;
  wasInterrupted: boolean;

  questions: QuestionAttemptData[];
}
