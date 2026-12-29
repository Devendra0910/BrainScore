import { useCallback, useEffect, useRef, useState } from "react";
import { generateFullQuestionSet, generateQuestionForLevel, type LevelQuestionSet } from "./generators";
import { computeAccuracy, computeFinalScore } from "./scoring";
import type {
  AnswerEvent,
  DeviceType,
  GamePhase,
  GeneratedQuestion,
  PatternPlanetAttemptData,
  PatternPlanetConfig,
  QuestionAttemptData,
  TerminationReason,
} from "./types";

function generateId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `attempt-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export interface DeviceInfo {
  deviceType: DeviceType;
  viewportWidthPx: number;
  viewportHeightPx: number;
}

export interface UsePatternPlanetGameOptions {
  participantId: string;
  ageMonths: number;
  config: PatternPlanetConfig;
  device: DeviceInfo;
  onComplete?: (attempt: PatternPlanetAttemptData) => void;
}

export function usePatternPlanetGame({
  participantId,
  ageMonths,
  config,
  device,
  onComplete,
}: UsePatternPlanetGameOptions) {
  const [phase, setPhase] = useState<GamePhase>("start");
  const [practiceQuestion, setPracticeQuestion] = useState<GeneratedQuestion | null>(null);
  const [levelIndex, setLevelIndex] = useState(0); // 0-based
  const [currentQuestion, setCurrentQuestion] = useState<GeneratedQuestion | null>(null);
  const [livesRemaining, setLivesRemaining] = useState(config.startingLives);
  const [remainingSeconds, setRemainingSeconds] = useState(config.totalDurationSec);
  const [lastAnswer, setLastAnswer] = useState<AnswerEvent | null>(null);
  const [finalAttempt, setFinalAttempt] = useState<PatternPlanetAttemptData | null>(null);

  const attemptIdRef = useRef(generateId());
  const assessmentStartedAtRef = useRef<string | null>(null);
  const assessmentStartPerfRef = useRef<number>(0);
  const questionSetsRef = useRef<LevelQuestionSet[]>([]);
  const usedRetryRef = useRef(false);
  const questionsDataRef = useRef<QuestionAttemptData[]>([]);
  const questionDisplayedAtPerfRef = useRef<number>(0);
  const questionDisplayedAtIsoRef = useRef<string>("");
  const finishedRef = useRef(false);
  const wasInterruptedRef = useRef(false);
  const phaseRef = useRef<GamePhase>(phase);
  const livesRef = useRef(config.startingLives);
  const levelIndexRef = useRef(0);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const beginPractice = useCallback(() => {
    setPracticeQuestion(generateQuestionForLevel(1));
    setPhase("practice");
  }, []);

  const showQuestion = useCallback((q: GeneratedQuestion) => {
    setCurrentQuestion(q);
    questionDisplayedAtPerfRef.current = Date.now();
    questionDisplayedAtIsoRef.current = new Date().toISOString();
  }, []);

  const finalizeAttempt = useCallback(
    (reason: TerminationReason, elapsedMs: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;

      const questions = questionsDataRef.current;
      const correctAnswers = questions.filter((q) => q.wasCorrect === true).length;
      const incorrectAnswers = questions.filter((q) => q.wasCorrect === false).length;
      const totalAttempted = questions.filter((q) => q.selectedAnswerIndex !== null).length;
      const levelsCompleted = levelIndexRef.current; // completed levels, 0-based index == count completed

      const attempt: PatternPlanetAttemptData = {
        attemptId: attemptIdRef.current,
        participantId,
        ageMonths,
        assessmentVersion: config.gameVersion,
        questionGeneratorVersion: config.questionGeneratorVersion,
        timestamp: assessmentStartedAtRef.current ?? new Date().toISOString(),
        deviceType: device.deviceType,
        viewportWidthPx: device.viewportWidthPx,
        viewportHeightPx: device.viewportHeightPx,

        levelsCompleted,
        highestLevelReached: Math.min(config.totalLevels, levelsCompleted + 1),
        totalQuestionsAttempted: totalAttempted,
        correctAnswers,
        incorrectAnswers,
        livesRemaining: livesRef.current,
        totalElapsedTimeMs: Math.round(elapsedMs),
        finalScore: computeFinalScore({
          levelsCompleted,
          pointsPerLevel: config.pointsPerLevel,
        }),
        accuracyPercentage: computeAccuracy({
          correctAnswers,
          totalAttempts: totalAttempted,
        }),
        terminationReason: reason,
        wasInterrupted: wasInterruptedRef.current,

        questions,
      };

      setFinalAttempt(attempt);
      setPhase("results");
      onComplete?.(attempt);
    },
    [ageMonths, config, device, onComplete, participantId],
  );

  const beginAssessment = useCallback(() => {
    finishedRef.current = false;
    wasInterruptedRef.current = false;
    usedRetryRef.current = false;
    questionsDataRef.current = [];
    livesRef.current = config.startingLives;
    levelIndexRef.current = 0;
    setLivesRemaining(config.startingLives);
    setLevelIndex(0);
    setRemainingSeconds(config.totalDurationSec);

    questionSetsRef.current = generateFullQuestionSet(config.totalLevels);

    assessmentStartedAtRef.current = new Date().toISOString();
    assessmentStartPerfRef.current = Date.now();
    setPhase("playing");
    showQuestion(questionSetsRef.current[0].primary);
  }, [config, showQuestion]);

  const skipPractice = useCallback(() => {
    beginAssessment();
  }, [beginAssessment]);

  const recordQuestionData = useCallback(
    (q: GeneratedQuestion, selectedIndex: number, correct: boolean, responseTimeMs: number) => {
      questionsDataRef.current = [
        ...questionsDataRef.current,
        {
          questionId: q.id,
          level: q.level,
          questionType: q.type,
          generationSeed: q.seed,
          rules: q.rules,
          questionConfig: {
            rows: q.rows,
            cols: q.cols,
            cells: q.cells,
            options: q.options,
            correctOptionIndex: q.correctOptionIndex,
          },
          answerOptionsOrder: q.options.map((_, i) => i),
          correctAnswerIndex: q.correctOptionIndex,
          selectedAnswerIndex: selectedIndex,
          wasCorrect: correct,
          questionDisplayedAt: questionDisplayedAtIsoRef.current,
          answeredAt: new Date().toISOString(),
          responseTimeMs,
          isRetry: q.isRetry,
        },
      ];
    },
    [],
  );

  const selectAnswer = useCallback(
    (optionIndex: number) => {
      const activePhase = phaseRef.current;
      if (activePhase !== "practice" && activePhase !== "playing") return;
      if (activePhase === "playing" && finishedRef.current) return;

      if (activePhase === "practice") {
        if (!practiceQuestion) return;
        const correct = optionIndex === practiceQuestion.correctOptionIndex;
        setLastAnswer({
          questionId: practiceQuestion.id,
          selectedOptionIndex: optionIndex,
          correct,
          timestamp: new Date().toISOString(),
          responseTimeMs: 0,
        });
        if (correct) beginAssessment();
        return;
      }

      // Stop accepting input the instant time has actually run out, even if
      // the rendered countdown hasn't re-painted yet.
      const elapsedNow = Date.now() - assessmentStartPerfRef.current;
      if (elapsedNow / 1000 >= config.totalDurationSec) return;

      if (!currentQuestion) return;
      const responseTimeMs = Date.now() - questionDisplayedAtPerfRef.current;
      const correct = optionIndex === currentQuestion.correctOptionIndex;

      setLastAnswer({
        questionId: currentQuestion.id,
        selectedOptionIndex: optionIndex,
        correct,
        timestamp: new Date().toISOString(),
        responseTimeMs,
      });
      recordQuestionData(currentQuestion, optionIndex, correct, responseTimeMs);

      if (correct) {
        const isLastLevel = levelIndexRef.current + 1 >= config.totalLevels;
        levelIndexRef.current += 1;
        setLevelIndex(levelIndexRef.current);
        if (isLastLevel) {
          finalizeAttempt("completed_all_levels", Date.now() - assessmentStartPerfRef.current);
        } else {
          showQuestion(questionSetsRef.current[levelIndexRef.current].primary);
        }
        return;
      }

      // Incorrect: deduct a life from the global budget.
      livesRef.current -= 1;
      setLivesRemaining(livesRef.current);
      if (livesRef.current <= 0) {
        finalizeAttempt("out_of_lives", Date.now() - assessmentStartPerfRef.current);
        return;
      }
      // One life left: show a different, equivalent-difficulty question at the same level.
      showQuestion(questionSetsRef.current[levelIndexRef.current].retry);
    },
    [
      beginAssessment,
      config,
      currentQuestion,
      finalizeAttempt,
      practiceQuestion,
      recordQuestionData,
      showQuestion,
    ],
  );

  const resetForNewAttempt = useCallback(() => {
    attemptIdRef.current = generateId();
    finishedRef.current = false;
    wasInterruptedRef.current = false;
    setFinalAttempt(null);
    setPhase("start");
    setLevelIndex(0);
    levelIndexRef.current = 0;
    setLivesRemaining(config.startingLives);
    livesRef.current = config.startingLives;
  }, [config.startingLives]);

  // Continuous countdown, never reset between levels/questions — only
  // beginAssessment resets the clock.
  useEffect(() => {
    if (phase !== "playing") return;
    const interval = setInterval(() => {
      const elapsedMs = Date.now() - assessmentStartPerfRef.current;
      const remaining = Math.max(0, config.totalDurationSec - elapsedMs / 1000);
      setRemainingSeconds(remaining);
      if (remaining <= 0 && !finishedRef.current) {
        finalizeAttempt("timeout", elapsedMs);
      }
    }, 100);
    return () => clearInterval(interval);
  }, [phase, config.totalDurationSec, finalizeAttempt]);

  // Flag (never pause) the clock on backgrounding — pausing during the
  // scored assessment is explicitly disallowed by the spec.
  useEffect(() => {
    function handleVisibilityChange() {
      if (document.hidden && phaseRef.current === "playing") {
        wasInterruptedRef.current = true;
      }
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  return {
    phase,
    practiceQuestion,
    levelIndex,
    currentQuestion,
    livesRemaining,
    remainingSeconds,
    lastAnswer,
    finalAttempt,
    beginPractice,
    skipPractice,
    selectAnswer,
    resetForNewAttempt,
  };
}
