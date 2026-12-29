import type { TeddyLookingConfig } from "./types";

export const DEFAULT_TEDDY_LOOKING_CONFIG: TeddyLookingConfig = {
  gameVersion: "1.0.0",
  assetVersion: "1.0.0",
  totalDurationSec: 60,
  totalLevels: 10,
  pointsPerLevel: 10,
  maxScore: 100,
};

export function mergeConfig(
  overrides?: Partial<TeddyLookingConfig>,
): TeddyLookingConfig {
  if (!overrides) return DEFAULT_TEDDY_LOOKING_CONFIG;
  return { ...DEFAULT_TEDDY_LOOKING_CONFIG, ...overrides };
}

/** Per-level difficulty parameters. Every value here is intentionally exposed
 * so future calibration never has to touch generator logic. */
export interface LevelConfig {
  level: number;
  numberOfToys: number;
  /** Starting angle (degrees, screen convention: 0=right, 90=down) for the toy ring. */
  startAngleDeg: number;
  /** Fraction of the eye socket's maximum safe pupil displacement to use. */
  gazeStrengthFraction: number;
  usesPointing: boolean;
  usesHeadTurn: boolean;
  numberOfCharacters: 1 | 2;
}

export const LEVEL_CONFIGS: LevelConfig[] = [
  { level: 1, numberOfToys: 2, startAngleDeg: 180, gazeStrengthFraction: 0.85, usesPointing: true, usesHeadTurn: true, numberOfCharacters: 1 },
  { level: 2, numberOfToys: 2, startAngleDeg: 180, gazeStrengthFraction: 0.85, usesPointing: false, usesHeadTurn: true, numberOfCharacters: 1 },
  { level: 3, numberOfToys: 4, startAngleDeg: -90, gazeStrengthFraction: 0.85, usesPointing: false, usesHeadTurn: true, numberOfCharacters: 1 },
  { level: 4, numberOfToys: 4, startAngleDeg: -90, gazeStrengthFraction: 0.85, usesPointing: false, usesHeadTurn: false, numberOfCharacters: 1 },
  { level: 5, numberOfToys: 4, startAngleDeg: -45, gazeStrengthFraction: 0.85, usesPointing: false, usesHeadTurn: false, numberOfCharacters: 1 },
  { level: 6, numberOfToys: 6, startAngleDeg: -90, gazeStrengthFraction: 0.85, usesPointing: false, usesHeadTurn: false, numberOfCharacters: 1 },
  { level: 7, numberOfToys: 8, startAngleDeg: -90, gazeStrengthFraction: 0.85, usesPointing: false, usesHeadTurn: false, numberOfCharacters: 1 },
  { level: 8, numberOfToys: 8, startAngleDeg: -90, gazeStrengthFraction: 0.6, usesPointing: false, usesHeadTurn: false, numberOfCharacters: 1 },
  { level: 9, numberOfToys: 8, startAngleDeg: -90, gazeStrengthFraction: 0.85, usesPointing: false, usesHeadTurn: false, numberOfCharacters: 2 },
  { level: 10, numberOfToys: 8, startAngleDeg: -90, gazeStrengthFraction: 0.85, usesPointing: false, usesHeadTurn: false, numberOfCharacters: 2 },
];

export function levelConfigFor(level: number): LevelConfig {
  const found = LEVEL_CONFIGS.find((l) => l.level === level);
  if (!found) throw new Error(`No level config for level ${level}`);
  return found;
}
