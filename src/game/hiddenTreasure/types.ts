/** Core type definitions for Hidden Treasure (Q8) spatial cognition game. */

export interface GridLayout {
  rows: number;
  cols: number;
}

export interface LevelConfig {
  level: number;
  chestCount: number;
  rows: number;
  cols: number;
  swapCount: number;
  swapDurationMs: number;
}

/** One pairwise exchange, expressed as the two *slot* indices (not chest
 * ids) that swap contents — whichever chest currently occupies each slot
 * moves to the other (spec section 5: "maintain... current positions"). */
export interface SwapStep {
  slotA: number;
  slotB: number;
}

/** The fully pre-generated, deterministic plan for one level (spec section
 * 6: "store the generated movement sequence before the level starts"). */
export interface LevelPlan {
  level: number;
  config: LevelConfig;
  /** Permanent chest ids, index = initial slot. */
  chestIds: string[];
  treasureChestId: string;
  initialTreasureSlot: number;
  swaps: SwapStep[];
  /** slot -> chestId after every swap has been applied. */
  finalArrangement: string[];
  finalTreasureSlot: number;
  /** How many of `swaps` actually moved the treasure chest. */
  treasureSwapCount: number;
}

export type GamePhase = "start" | "practice" | "playing" | "results";

/** Sub-phase within a single level's play (spec section 9's three
 * instruction states). */
export type LevelPhase = "reveal" | "movement" | "response";

export type CompletionStatus = "completed_all_levels" | "timeout" | "interrupted";

export type LevelCompletionStatus = "correct" | "incorrect" | "unanswered";

export type DeviceType = "tablet" | "mobile" | "desktop" | "unknown";

/** Per-level record (spec section 12, "Record the following for every level"). */
export interface LevelAttemptData {
  level: number;
  chestCount: number;
  rows: number;
  cols: number;
  initialTreasurePosition: number;
  treasureChestId: string;
  swaps: SwapStep[];
  treasureSwapCount: number;
  swapDurationMs: number;
  animationStartedAt: string | null;
  animationEndedAt: string | null;
  finalArrangement: string[];
  correctFinalPosition: number;
  selectedChestId: string | null;
  selectedPosition: number | null;
  correctness: boolean | null;
  diamondRevealedAt: string;
  responseAvailableAt: string | null;
  respondedAt: string | null;
  responseLatencyMs: number | null;
  completionStatus: LevelCompletionStatus;
}

export interface HiddenTreasureConfig {
  gameVersion: string;
  difficultyConfigVersion: string;
  totalDurationSec: number;
  totalLevels: number;
  pointsPerCorrect: number;
  maxScore: number;
  language: string;
}

export interface HiddenTreasureAttemptData {
  attemptId: string;
  participantId: string;
  ageMonths: number;
  gameVersion: string;
  difficultyConfigVersion: string;
  randomizationSeed: number;
  deviceType: DeviceType;
  viewportWidthPx: number;
  viewportHeightPx: number;
  language: string;

  startedAt: string;
  endedAt: string | null;
  totalElapsedTimeMs: number;

  levelsAttempted: number;
  correctAnswers: number;
  incorrectAnswers: number;
  unansweredLevels: number;
  finalScore: number;

  completionStatus: CompletionStatus;
  wasInterrupted: boolean;

  levels: LevelAttemptData[];
}
