/** Core type definitions for the Toy Hunt (Q2) visual search game. */

export type ToyCategory =
  | "vehicles"
  | "air_space_water"
  | "classic_toys"
  | "sports_equipment"
  | "outdoor_play"
  | "musical_toys"
  | "building_puzzle"
  | "art_craft"
  | "pretend_play"
  | "party_fun"
  | "miniature_playsets";

export interface ToyDefinition {
  id: string;
  name: string;
  category: ToyCategory;
  asset: string;
}

export type GamePhase = "start" | "practice" | "playing" | "results";

export type DeviceType = "tablet" | "mobile" | "desktop" | "unknown";

/** One entry of the difficulty progression table (section 5 of the spec).
 * Grids are not always square — e.g. level 2 is 2x3, not 3x3 — so rows and
 * cols are tracked separately rather than as a single gridSize. */
export interface LevelDefinition {
  level: number;
  rows: number;
  cols: number;
  objectsDisplayed: number;
  baseCumulativeScore: number;
}

/**
 * Tunable parameters, kept separate from game logic/UI so difficulty,
 * timing and the penalty can be recalibrated per age band without
 * touching the state machine or scoring.
 */
export interface ToyHuntConfig {
  gameVersion: string;
  assetLibraryVersion: string;
  maxDurationSec: number;
  totalLevels: number;
  incorrectPenaltySec: number;
  pointsPerLevel: number;
  /** Divisor applied to effective time to get the score deduction (section 8: effectiveTime / 5). */
  timePenaltyDivisor: number;
  maxScore: number;
  levels: LevelDefinition[];
}

export interface SelectionEvent {
  objectId: string;
  timestamp: string;
  elapsedMs: number;
  correct: boolean;
}

export interface LevelAttemptData {
  levelNumber: number;
  rows: number;
  cols: number;
  targetObjectId: string;
  gridObjectIds: string[];
  targetPosition: number;
  gridCellWidthPx: number;
  gridCellHeightPx: number;
  levelStartTimestamp: string;
  timeToFirstSelectionMs: number | null;
  selections: SelectionEvent[];
  incorrectSelectionsBeforeSuccess: number;
  totalLevelCompletionTimeMs: number | null;
  completed: boolean;
}

export type ToyHuntCompletionStatus = "completed" | "timeout" | "interrupted";

export interface DeviceCapability {
  supported: boolean;
  reason: string | null;
  deviceType: DeviceType;
  viewportWidthPx: number;
  viewportHeightPx: number;
}

export interface ToyHuntScoreBreakdown {
  effectiveTimeSec: number;
  remainingTimeSec: number;
  baseScore: number;
  timePenalty: number;
  finalScore: number;
}

export interface ToyHuntAttemptData {
  attemptId: string;
  participantId: string;
  ageMonths: number;
  assessmentVersion: string;
  assetLibraryVersion: string;
  timestamp: string;
  deviceType: DeviceType;
  viewportWidthPx: number;
  viewportHeightPx: number;

  levelsCompleted: number;
  totalCorrectSelections: number;
  totalIncorrectSelections: number;
  actualElapsedTimeSec: number;
  effectiveElapsedTimeSec: number;
  totalTimePenalty: number;
  baseScore: number;
  finalScore: number;

  completionStatus: ToyHuntCompletionStatus;
  wasInterrupted: boolean;

  levels: LevelAttemptData[];
}
