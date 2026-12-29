import type { ColourName, FollowInstructionsConfig, Language, Localized, SizeName } from "./types";

export const DEFAULT_FOLLOW_INSTRUCTIONS_CONFIG: FollowInstructionsConfig = {
  gameVersion: "1.0.0",
  questionGeneratorVersion: "1.0.0",
  assetVersion: "1.0.0",
  audioVersion: "1.0.0",
  activeResponseTimeBudgetSec: 90,
  totalLevels: 10,
  pointsPerCorrect: 10,
  maxScore: 100,
  language: "en",
  allowReplayPerQuestion: 1,
};

export function mergeConfig(overrides?: Partial<FollowInstructionsConfig>): FollowInstructionsConfig {
  if (!overrides) return DEFAULT_FOLLOW_INSTRUCTIONS_CONFIG;
  return { ...DEFAULT_FOLLOW_INSTRUCTIONS_CONFIG, ...overrides };
}

/** Spec section 6 colour palette (4 colours, enough to need genuine colour
 * discrimination without overwhelming a 3-5 year old). */
export const COLOUR_HEX: Record<ColourName, string> = {
  red: "#DC2626",
  blue: "#2563EB",
  yellow: "#EAB308",
  green: "#16A34A",
};

export const COLOURS: ColourName[] = ["red", "blue", "yellow", "green"];

/** Spec section 5, level 3: small 45%, medium 70%, large 100%. */
export const SIZE_SCALE: Record<SizeName, number> = { small: 0.45, medium: 0.7, large: 1.0 };

export const SIZES: SizeName[] = ["small", "medium", "large"];

export const SPEECH_LANG_CODE: Record<Language, string> = {
  en: "en-US",
  hi: "hi-IN",
  mr: "mr-IN",
};

export const LANGUAGE_LABEL: Record<Language, string> = {
  en: "English",
  hi: "हिंदी",
  mr: "मराठी",
};

export function localize(text: Localized, lang: Language): string {
  return text[lang] ?? text.en;
}
