export { TeddyLookingGame } from "./TeddyLookingGame";
export type { TeddyLookingGameProps } from "./TeddyLookingGame";
export { DEFAULT_TEDDY_LOOKING_CONFIG, mergeConfig, LEVEL_CONFIGS, levelConfigFor } from "./config";
export { computeFinalScore, computeAccuracy } from "./scoring";
export { generateQuestionForLevel, generateFullQuestionSet } from "./generators";
export { validateQuestion } from "./validation";
export type {
  SocialCueType,
  BowTieColor,
  BearPose,
  ToyPlacement,
  GeneratedQuestion,
  GamePhase,
  CompletionStatus,
  TeddyLookingConfig,
  AnswerEvent,
  QuestionAttemptData,
  DeviceType,
  TeddyLookingAttemptData,
} from "./types";
