import type { PatternPlanetConfig } from "./types";

export const DEFAULT_PATTERN_PLANET_CONFIG: PatternPlanetConfig = {
  gameVersion: "1.0.0",
  questionGeneratorVersion: "1.0.0",
  totalDurationSec: 60,
  totalLevels: 10,
  startingLives: 2,
  answerOptionsCount: 4,
  pointsPerLevel: 10,
  maxScore: 100,
};

export function mergeConfig(
  overrides?: Partial<PatternPlanetConfig>,
): PatternPlanetConfig {
  if (!overrides) return DEFAULT_PATTERN_PLANET_CONFIG;
  return { ...DEFAULT_PATTERN_PLANET_CONFIG, ...overrides };
}
