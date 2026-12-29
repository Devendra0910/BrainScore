export { FollowInstructionsGame } from "./FollowInstructionsGame";
export type { FollowInstructionsGameProps } from "./FollowInstructionsGame";
export { DEFAULT_FOLLOW_INSTRUCTIONS_CONFIG, mergeConfig, COLOUR_HEX, COLOURS, SIZE_SCALE, SIZES, SPEECH_LANG_CODE, LANGUAGE_LABEL } from "./config";
export {
  evaluateResponse,
  isSequenceError,
  countCorrectObjects,
  countCorrectPositions,
  classifyError,
  refineErrorClassification,
  computeFinalScore,
  computeAccuracy,
  computeSubdomainScore,
  computeAverageResponseTime,
  computeAverageFirstSelectionLatency,
  computeAverageInterSelectionTime,
} from "./scoring";
export { generateQuestionForLevel, generateFullQuestionSet } from "./generators";
export { validateQuestion, generateValidated } from "./validation";
export type {
  Language,
  Localized,
  ObjectKind,
  ColourName,
  SizeName,
  ShapeName,
  SpatialRelation,
  SpatialRefName,
  GameObject,
  CognitiveSubdomain,
  GeneratedQuestion,
  GamePhase,
  CompletionStatus,
  QuestionCompletionStatus,
  ErrorClassification,
  SelectionEvent,
  QuestionAttemptData,
  DeviceType,
  SubdomainScore,
  FollowInstructionsConfig,
  FollowInstructionsAttemptData,
} from "./types";
