import type { MemorySafariConfig, SubtestConfig } from "./types";

/**
 * Default configuration matching the BrainScore Q1 scoring specification.
 * Every weight, animal count and time limit here is intentionally data,
 * not a hardcoded constant inside game logic, so it can be recalibrated
 * per age band without touching the state machine, scoring or UI.
 */
export const DEFAULT_SUBTESTS: [SubtestConfig, SubtestConfig] = [
  {
    id: "q1_1",
    label: "Q1.1",
    difficultyLabel: "Basic",
    numTargetAnimals: 5,
    memorisationDurationSec: 15,
    recognitionDurationSec: 30,
    weight: 0.8,
  },
  {
    id: "q1_2",
    label: "Q1.2",
    difficultyLabel: "Advanced",
    numTargetAnimals: 10,
    memorisationDurationSec: 30,
    recognitionDurationSec: 60,
    weight: 0.2,
  },
];

export const DEFAULT_MEMORY_SAFARI_CONFIG: MemorySafariConfig = {
  gameVersion: "1.0.0",
  scoringAlgorithmVersion: "1.0.0",
  gridColumns: 5,
  gridRows: 6,
  subtests: DEFAULT_SUBTESTS,
};

/**
 * Illustrative presets for future age-specific difficulty tuning. Not
 * applied automatically — a host app can pass one in via `configOverrides`
 * when composing <MemorySafariGame />.
 */
export const AGE_BAND_CONFIG_PRESETS: Record<
  "3-4y" | "4-5y" | "5-6y",
  Partial<MemorySafariConfig>
> = {
  "3-4y": {
    subtests: [
      { ...DEFAULT_SUBTESTS[0], memorisationDurationSec: 35, recognitionDurationSec: 70 },
      { ...DEFAULT_SUBTESTS[1], memorisationDurationSec: 40, recognitionDurationSec: 80 },
    ],
  },
  "4-5y": {
    subtests: DEFAULT_SUBTESTS,
  },
  "5-6y": {
    subtests: [
      { ...DEFAULT_SUBTESTS[0], memorisationDurationSec: 25, recognitionDurationSec: 50 },
      { ...DEFAULT_SUBTESTS[1], memorisationDurationSec: 25, recognitionDurationSec: 60 },
    ],
  },
};

export function mergeConfig(
  overrides?: Partial<MemorySafariConfig>,
): MemorySafariConfig {
  if (!overrides) return DEFAULT_MEMORY_SAFARI_CONFIG;
  return {
    ...DEFAULT_MEMORY_SAFARI_CONFIG,
    ...overrides,
    subtests: overrides.subtests ?? DEFAULT_MEMORY_SAFARI_CONFIG.subtests,
  };
}
