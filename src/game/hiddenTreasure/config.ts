import type { HiddenTreasureConfig, LevelConfig } from "./types";

export const DEFAULT_HIDDEN_TREASURE_CONFIG: HiddenTreasureConfig = {
  gameVersion: "1.0.0",
  difficultyConfigVersion: "1.0.0",
  totalDurationSec: 90,
  totalLevels: 10,
  pointsPerCorrect: 10,
  maxScore: 100,
  language: "en",
};

export function mergeConfig(overrides?: Partial<HiddenTreasureConfig>): HiddenTreasureConfig {
  if (!overrides) return DEFAULT_HIDDEN_TREASURE_CONFIG;
  return { ...DEFAULT_HIDDEN_TREASURE_CONFIG, ...overrides };
}

/** Spec section 4's exact initial difficulty table — kept as configurable
 * data, never hardcoded into the gameplay engine. */
export const DEFAULT_LEVEL_CONFIGS: LevelConfig[] = [
  { level: 1, chestCount: 2, rows: 1, cols: 2, swapCount: 1, swapDurationMs: 1100 },
  { level: 2, chestCount: 3, rows: 1, cols: 3, swapCount: 1, swapDurationMs: 1000 },
  { level: 3, chestCount: 3, rows: 1, cols: 3, swapCount: 2, swapDurationMs: 950 },
  { level: 4, chestCount: 3, rows: 1, cols: 3, swapCount: 3, swapDurationMs: 850 },
  { level: 5, chestCount: 4, rows: 1, cols: 4, swapCount: 3, swapDurationMs: 800 },
  { level: 6, chestCount: 4, rows: 1, cols: 4, swapCount: 4, swapDurationMs: 700 },
  { level: 7, chestCount: 4, rows: 2, cols: 2, swapCount: 2, swapDurationMs: 750 },
  { level: 8, chestCount: 6, rows: 2, cols: 3, swapCount: 3, swapDurationMs: 650 },
  { level: 9, chestCount: 9, rows: 3, cols: 3, swapCount: 3, swapDurationMs: 600 },
  { level: 10, chestCount: 9, rows: 3, cols: 3, swapCount: 4, swapDurationMs: 500 },
];

export function levelConfigFor(level: number, levelConfigs: LevelConfig[] = DEFAULT_LEVEL_CONFIGS): LevelConfig {
  const found = levelConfigs.find((l) => l.level === level);
  if (!found) throw new Error(`No level config for level ${level}`);
  return found;
}

/** Spec section 10 — practice uses its own fixed, gentler configuration,
 * independent of the scored ladder. */
export const PRACTICE_LEVEL_CONFIG: LevelConfig = {
  level: 0,
  chestCount: 2,
  rows: 1,
  cols: 2,
  swapCount: 1,
  swapDurationMs: 1800,
};

export const PRACTICE_DIAMOND_REVEAL_MS = 3000;
export const DIAMOND_REVEAL_MS = 1500;

/** A grid's "layout family" for the exploratory horizontal vs. 2D subscore
 * split (spec section 13). */
export function isHorizontalLayout(config: Pick<LevelConfig, "rows">): boolean {
  return config.rows === 1;
}
