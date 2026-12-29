export { PatternPlanetGame } from "./PatternPlanetGame";
export type { PatternPlanetGameProps } from "./PatternPlanetGame";
export { DEFAULT_PATTERN_PLANET_CONFIG, mergeConfig } from "./config";
export { computeFinalScore, computeAccuracy } from "./scoring";
export { generateQuestionForLevel, generateFullQuestionSet } from "./generators";
export { validateQuestion } from "./validation";
export type {
  ShapeKind,
  ColorKind,
  FillKind,
  SizeKind,
  MarkingKind,
  RotationDeg,
  VisualElement,
  PromptCell,
  QuestionType,
  QuestionMode,
  GeneratedQuestion,
  GamePhase,
  TerminationReason,
  PatternPlanetConfig,
  AnswerEvent,
  QuestionAttemptData,
  DeviceType,
  PatternPlanetAttemptData,
} from "./types";
