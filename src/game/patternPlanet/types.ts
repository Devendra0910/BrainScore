/** Core type definitions for the Pattern Planet (Q3) non-verbal reasoning game. */

export type ShapeKind =
  | "circle"
  | "square"
  | "triangle"
  | "rectangle"
  | "diamond"
  | "pentagon"
  | "hexagon"
  | "star"
  | "crescent"
  | "cross"
  | "heart"
  | "oval"
  | "semicircle"
  | "trapezoid"
  | "arrow"
  | "chevron"
  | "flag"
  | "lshape"
  | "tshape";

export type ColorKind =
  | "red"
  | "blue"
  | "green"
  | "yellow"
  | "orange"
  | "black"
  | "white";

export type FillKind = "solid" | "outline";
export type SizeKind = "sm" | "md" | "lg";
export type MarkingKind = "none" | "dot" | "stripe" | "ring";

/** 45-degree rotation steps; 0 = pointing up / canonical orientation, clockwise. */
export type RotationDeg = 0 | 45 | 90 | 135 | 180 | 225 | 270 | 315;

/** One fully-specified visual glyph. Every question is built entirely from these. */
export interface VisualElement {
  shape: ShapeKind;
  color: ColorKind;
  rotationDeg: RotationDeg;
  size: SizeKind;
  fill: FillKind;
  /** How many copies of this glyph are shown together in one cell. */
  quantity: number;
  reflected: boolean;
  marking: MarkingKind;
}

/** A cell may hold 2+ independently-varying glyphs (e.g. "arrow + 3 dots" in level 10). */
export type PromptCell =
  | { kind: "element"; elements: VisualElement[] }
  | { kind: "blank" };

export type QuestionType =
  | "alternating"
  | "classification"
  | "three-repeat"
  | "quantity"
  | "grouped"
  | "rotation"
  | "two-rules"
  | "analogy"
  | "matrix3x3"
  | "multi-rule";

/** How the gameplay screen should present/interact with this question. */
export type QuestionMode = "sequence" | "odd-one-out";

export interface GeneratedQuestion {
  id: string;
  level: number;
  type: QuestionType;
  seed: number;
  mode: QuestionMode;
  rows: number;
  cols: number;
  /** length === rows * cols. Exactly one {kind:"blank"} in "sequence" mode; none in "odd-one-out" mode. */
  cells: PromptCell[];
  /** Always exactly 4. Each option is 1+ composite elements (e.g. "arrow + 3 dots"). */
  options: VisualElement[][];
  correctOptionIndex: number;
  /** Human-readable description(s) of the underlying logical rule(s), for data capture/explanation. */
  rules: string[];
  explanation: string;
  /** Whether this question was generated as the same-level retry after a wrong answer. */
  isRetry: boolean;
}

export type GamePhase = "start" | "practice" | "playing" | "results";

export type TerminationReason =
  | "completed_all_levels"
  | "out_of_lives"
  | "timeout"
  | "interrupted";

export interface PatternPlanetConfig {
  gameVersion: string;
  questionGeneratorVersion: string;
  totalDurationSec: number;
  totalLevels: number;
  startingLives: number;
  answerOptionsCount: number;
  pointsPerLevel: number;
  maxScore: number;
}

export interface AnswerEvent {
  questionId: string;
  selectedOptionIndex: number;
  correct: boolean;
  timestamp: string;
  responseTimeMs: number;
}

export interface QuestionAttemptData {
  questionId: string;
  level: number;
  questionType: QuestionType;
  generationSeed: number;
  rules: string[];
  /** Serialisable snapshot of the full question configuration (cells + options). */
  questionConfig: Pick<
    GeneratedQuestion,
    "rows" | "cols" | "cells" | "options" | "correctOptionIndex"
  >;
  answerOptionsOrder: number[];
  correctAnswerIndex: number;
  selectedAnswerIndex: number | null;
  wasCorrect: boolean | null;
  questionDisplayedAt: string;
  answeredAt: string | null;
  responseTimeMs: number | null;
  isRetry: boolean;
}

export type DeviceType = "tablet" | "mobile" | "desktop" | "unknown";

export interface PatternPlanetAttemptData {
  attemptId: string;
  participantId: string;
  ageMonths: number;
  assessmentVersion: string;
  questionGeneratorVersion: string;
  timestamp: string;
  deviceType: DeviceType;
  viewportWidthPx: number;
  viewportHeightPx: number;

  levelsCompleted: number;
  highestLevelReached: number;
  totalQuestionsAttempted: number;
  correctAnswers: number;
  incorrectAnswers: number;
  livesRemaining: number;
  totalElapsedTimeMs: number;
  finalScore: number;
  accuracyPercentage: number | null;
  terminationReason: TerminationReason;
  wasInterrupted: boolean;

  questions: QuestionAttemptData[];
}
