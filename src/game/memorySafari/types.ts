/** Core type definitions for the Memory Safari game module. */

export type AnimalId =
  | "elephant"
  | "lion"
  | "giraffe"
  | "zebra"
  | "panda"
  | "penguin"
  | "owl"
  | "fox"
  | "rabbit"
  | "turtle"
  | "octopus"
  | "flamingo"
  | "koala"
  | "hedgehog"
  | "dolphin"
  | "frog"
  | "monkey"
  | "peacock"
  | "sloth"
  | "whale"
  | "tiger"
  | "bear"
  | "cow"
  | "pig"
  | "dog"
  | "cat"
  | "horse"
  | "sheep"
  | "crocodile"
  | "squirrel";

export interface AnimalDefinition {
  id: AnimalId;
  name: string;
  /** Short spoken label used for optional audio instructions / accessibility. */
  spokenName: string;
}

/** The two compulsory subtests that make up the Memory Safari assessment. */
export type SubtestId = "q1_1" | "q1_2";

export type GamePhase =
  | "introduction"
  | "memorisation"
  | "recognition"
  | "interstitial"
  | "results";

/**
 * Tunable parameters for one subtest, kept separate from UI so difficulty /
 * weighting can be recalibrated without touching game logic or components.
 */
export interface SubtestConfig {
  id: SubtestId;
  label: string;
  difficultyLabel: string;
  /** N: how many target animals the child must remember. */
  numTargetAnimals: number;
  memorisationDurationSec: number;
  recognitionDurationSec: number;
  /** Contribution of this subtest's score to the final Memory BrainScore (0-1). */
  weight: number;
}

export interface MemorySafariConfig {
  gameVersion: string;
  scoringAlgorithmVersion: string;
  /** Size of the recognition grid pool; must equal gridColumns * gridRows. */
  gridColumns: number;
  gridRows: number;
  subtests: [SubtestConfig, SubtestConfig];
}

/** One selection or deselection event during a recognition phase. */
export interface SelectionEvent {
  animalId: AnimalId;
  action: "select" | "deselect";
  /** Milliseconds elapsed since this subtest's recognition phase started. */
  elapsedMs: number;
  /** Wall-clock ISO timestamp. */
  timestamp: string;
}

export interface SubtestScore {
  /** C/N as a percentage, 0-100. */
  accuracyPercentage: number;
  /** Accuracy contribution out of 80. */
  accuracyScore: number;
  /** Speed contribution out of 20, scaled by accuracy. */
  speedScore: number;
  /** accuracyScore + speedScore, out of 100. */
  finalScore: number;
}

/** Full data capture record for one subtest attempt (Q1.1 or Q1.2). */
export interface SubtestAttemptData {
  subtestId: SubtestId;
  numTargetAnimals: number;

  targetAnimalIds: AnimalId[];
  recognitionGridOrder: AnimalId[];
  selectedAnimalIds: AnimalId[];

  correctAnimalIds: AnimalId[];
  incorrectAnimalIds: AnimalId[];
  missedAnimalIds: AnimalId[];

  timeToFirstSelectionMs: number | null;
  selectionEvents: SelectionEvent[];
  selectionChangeCount: number;

  recognitionTimeMs: number;
  timedOut: boolean;
  wasInterrupted: boolean;

  accuracyPercentage: number;
  accuracyScore: number;
  speedScore: number;
  finalScore: number;
}

export type AssessmentCompletionStatus = "completed" | "incomplete" | "interrupted";

/** Full data capture record for the complete Memory Safari assessment (both subtests). */
export interface MemorySafariAttemptData {
  attemptId: string;
  childId: string;
  childAgeMonths: number;
  assessmentTimestamp: string;
  gameVersion: string;
  scoringAlgorithmVersion: string;

  subtests: SubtestAttemptData[];

  q1_1Score: number | null;
  q1_2Score: number | null;
  finalMemoryBrainScore: number | null;

  totalAssessmentDurationMs: number;
  completionStatus: AssessmentCompletionStatus;
}
