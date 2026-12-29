export { SwitchMasterGame } from "./SwitchMasterGame";
export type { SwitchMasterGameProps } from "./SwitchMasterGame";
export {
  DEFAULT_SWITCH_MASTER_CONFIG,
  mergeConfig,
  DEFAULT_RULE_SEQUENCE,
  DEFAULT_CONFLICT_SWITCH_QUESTION_NUMBERS,
  DEFAULT_REFERENCE_A,
  PRACTICE_RULE_ORDER,
  RULE_INSTRUCTION_TEXT,
  RULE_LABEL,
} from "./config";
export {
  computeFinalScore,
  computeAccuracy,
  computeOverallAccuracy,
  computeSwitchAccuracy,
  computeMaintenanceAccuracy,
  computeConflictSwitchAccuracy,
  computeNonConflictSwitchAccuracy,
  computeSwitchCost,
  computeRuleAccuracy,
  computePreviousRuleErrors,
} from "./scoring";
export { generateFullQuestionSet, generateQuestionSequence, buildPracticeQuestion } from "./generators";
export { validateQuestion, validateSequence } from "./validation";
export { getCorrectAnswer, complementOf, objectConfigId, ALL_OBJECT_CONFIGS, SORT_RULES, COLOUR_HEX, SIZE_SCALE } from "./objects";
export type {
  SortRule,
  BitValue,
  ObjectAttributes,
  TrialType,
  GeneratedQuestion,
  GamePhase,
  CompletionStatus,
  SwitchMasterConfig,
  RuleSequenceEntry,
  AnswerEvent,
  QuestionAttemptData,
  DeviceType,
  RuleAccuracyDatum,
  SwitchMasterAttemptData,
} from "./types";
