import type { CognitiveSubdomain, EmotionDetectiveConfig } from "./types";

export const DEFAULT_EMOTION_DETECTIVE_CONFIG: EmotionDetectiveConfig = {
  gameVersion: "1.0.0",
  assetVersion: "1.0.0",
  totalDurationSec: 60,
  totalLevels: 10,
  pointsPerLevel: 10,
  maxScore: 100,
  language: "en",
};

export function mergeConfig(
  overrides?: Partial<EmotionDetectiveConfig>,
): EmotionDetectiveConfig {
  if (!overrides) return DEFAULT_EMOTION_DETECTIVE_CONFIG;
  return { ...DEFAULT_EMOTION_DETECTIVE_CONFIG, ...overrides };
}

/** Maps each level to its scored cognitive subdomain (spec section 10). */
export function subdomainForLevel(level: number): CognitiveSubdomain {
  if (level <= 5) return "recognition";
  if (level <= 8) return "discrimination";
  return "understanding";
}

export interface LevelConfig {
  level: number;
  answerOptionsCount: number;
}

export const LEVEL_CONFIGS: LevelConfig[] = [
  { level: 1, answerOptionsCount: 2 },
  { level: 2, answerOptionsCount: 2 },
  { level: 3, answerOptionsCount: 3 },
  { level: 4, answerOptionsCount: 4 },
  { level: 5, answerOptionsCount: 4 },
  { level: 6, answerOptionsCount: 4 },
  { level: 7, answerOptionsCount: 4 },
  { level: 8, answerOptionsCount: 4 },
  { level: 9, answerOptionsCount: 4 },
  { level: 10, answerOptionsCount: 4 },
];

export function levelConfigFor(level: number): LevelConfig {
  const found = LEVEL_CONFIGS.find((l) => l.level === level);
  if (!found) throw new Error(`No level config for level ${level}`);
  return found;
}
