export { EmotionDetectiveGame } from "./EmotionDetectiveGame";
export type { EmotionDetectiveGameProps } from "./EmotionDetectiveGame";
export { DEFAULT_EMOTION_DETECTIVE_CONFIG, mergeConfig, LEVEL_CONFIGS, levelConfigFor, subdomainForLevel } from "./config";
export { computeFinalScore, computeAccuracy, computeSubdomainScore } from "./scoring";
export { generateQuestionForLevel, generateFullQuestionSet } from "./generators";
export { validateQuestion } from "./validation";
export type {
  EmotionKind,
  Intensity,
  HairStyle,
  FaceShape,
  CharacterAppearance,
  CognitiveSubdomain,
  FaceOption,
  PromptKind,
  ScenarioContext,
  GeneratedQuestion,
  GamePhase,
  CompletionStatus,
  EmotionDetectiveConfig,
  AnswerEvent,
  QuestionAttemptData,
  DeviceType,
  SubdomainScore,
  EmotionDetectiveAttemptData,
} from "./types";
