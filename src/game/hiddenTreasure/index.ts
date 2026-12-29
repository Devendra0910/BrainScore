export { HiddenTreasureGame } from "./HiddenTreasureGame";
export type { HiddenTreasureGameProps } from "./HiddenTreasureGame";
export { DEFAULT_HIDDEN_TREASURE_CONFIG, mergeConfig, DEFAULT_LEVEL_CONFIGS, levelConfigFor, PRACTICE_LEVEL_CONFIG, isHorizontalLayout } from "./config";
export {
  computeFinalScore,
  computeAccuracy,
  computeAverageCorrectResponseTime,
  computeLayoutSubscores,
} from "./scoring";
export { generateLevelPlan, generateSwapSequence, applySwaps } from "./engine/permutation";
export { slotPosition, allSlotPositions } from "./engine/layout";
export { computeSwapFrame, easeInOutCubic } from "./engine/animation";
export { validateLevelPlan, generateValidatedLevelPlan } from "./validation";
export type {
  GridLayout,
  LevelConfig,
  SwapStep,
  LevelPlan,
  GamePhase,
  LevelPhase,
  CompletionStatus,
  LevelCompletionStatus,
  DeviceType,
  LevelAttemptData,
  HiddenTreasureConfig,
  HiddenTreasureAttemptData,
} from "./types";
