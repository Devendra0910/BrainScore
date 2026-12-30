import type { LevelDefinition, ToyHuntConfig } from "./types";

/** The difficulty progression table from the spec (section 5): 2x2, 2x3,
 * 3x3, 3x4, 4x4, 4x5, 5x5, 5x6, 6x6, 6x7 — ramping up one dimension at a
 * time instead of jumping straight from NxN to (N+1)x(N+1). */
export const DEFAULT_LEVELS: LevelDefinition[] = Array.from(
  { length: 10 },
  (_, i) => {
    const level = i + 1;
    const rows = 2 + Math.floor(i / 2);
    const cols = rows + (level % 2 === 0 ? 1 : 0);
    return {
      level,
      rows,
      cols,
      objectsDisplayed: rows * cols,
      baseCumulativeScore: level * 10,
    };
  },
);

export const DEFAULT_TOY_HUNT_CONFIG: ToyHuntConfig = {
  gameVersion: "1.0.0",
  assetLibraryVersion: "1.0.0",
  maxDurationSec: 90,
  totalLevels: 10,
  incorrectPenaltySec: 5,
  pointsPerLevel: 10,
  timePenaltyDivisor: 5,
  maxScore: 100,
  levels: DEFAULT_LEVELS,
};

export function mergeConfig(
  overrides?: Partial<ToyHuntConfig>,
): ToyHuntConfig {
  if (!overrides) return DEFAULT_TOY_HUNT_CONFIG;
  return {
    ...DEFAULT_TOY_HUNT_CONFIG,
    ...overrides,
    levels: overrides.levels ?? DEFAULT_TOY_HUNT_CONFIG.levels,
  };
}

/**
 * Minimum viewport a grid of the given size can reasonably render with
 * non-overlapping touch targets. Used to flag unsupported screens (section
 * 10) rather than silently cramming an 11x11 grid onto a small phone.
 */
export const MIN_VIEWPORT_BY_GRID_SIZE: Record<number, number> = {
  2: 280,
  3: 300,
  4: 320,
  5: 340,
  6: 360,
  7: 420,
  8: 480,
  9: 540,
  10: 600,
  11: 660,
};

export const MIN_CELL_SIZE_PX = 44; // comfortable minimum touch target
