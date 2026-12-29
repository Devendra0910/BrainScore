import { useCallback, useEffect, useRef, useState } from "react";
import { PRACTICE_RULE_ORDER } from "./config";
import { buildPracticeQuestion, generateFullQuestionSet } from "./generators";
import {
  computeConflictSwitchAccuracy,
  computeFinalScore,
  computeMaintenanceAccuracy,
  computeNonConflictSwitchAccuracy,
  computeOverallAccuracy,
  computePreviousRuleErrors,
  computeRuleAccuracy,
  computeSwitchAccuracy,
  computeSwitchCost,
} from "./scoring";
import type {
  AnswerEvent,
  CompletionStatus,
  DeviceType,
  GamePhase,
  GeneratedQuestion,
  QuestionAttemptData,
  SwitchMasterAttemptData,
  SwitchMasterConfig,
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

export interface PracticeFeedback {
  selectedOptionIndex: number;
  correct: boolean;
}

export interface UseSwitchMasterGameOptions {
  participantId: string;
  ageMonths: number;
  config: SwitchMasterConfig;
  device: DeviceInfo;
  onComplete?: (attempt: SwitchMasterAttemptData) => void;
}

export function useSwitchMasterGame({
  participantId,
  ageMonths,
  config,
  device,
  onComplete,
}: UseSwitchMasterGameOptions) {
  const [phase, setPhase] = useState<GamePhase>("start");
  const [practiceStepIndex, setPracticeStepIndex] = useState(0);
  const [practiceQuestion, setPracticeQuestion] = useState<GeneratedQuestion | null>(null);
  const [practiceFeedback, setPracticeFeedback] = useState<PracticeFeedback | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0); // 0-based count already answered
  const [currentQuestion, setCurrentQuestion] = useState<GeneratedQuestion | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(config.totalDurationSec);
  const [lastAnswer, setLastAnswer] = useState<AnswerEvent | null>(null);
  const [finalAttempt, setFinalAttempt] = useState<SwitchMasterAttemptData | null>(null);

  const attemptIdRef = useRef(generateId());
  const seedRef = useRef(0);
  const assessmentStartedAtRef = useRef<string | null>(null);
  const assessmentStartPerfRef = useRef<number>(0);
  const questionsRef = useRef<GeneratedQuestion[]>([]);
  const questionsDataRef = useRef<QuestionAttemptData[]>([]);
  const currentQuestionRef = useRef<GeneratedQuestion | null>(null);
  const questionDisplayedAtPerfRef = useRef<number>(0);
  const questionDisplayedAtIsoRef = useRef<string>("");
  const instructionAudioDurationRef = useRef<number>(0);
  const finishedRef = useRef(false);
  const processingAnswerRef = useRef(false);
  const wasInterruptedRef = useRef(false);
  const phaseRef = useRef<GamePhase>(phase);
  const questionIndexRef = useRef(0);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const beginPractice = useCallback(() => {
    setPracticeStepIndex(0);
    setPracticeQuestion(buildPracticeQuestion(PRACTICE_RULE_ORDER[0]));
    setPracticeFeedback(null);
    setPhase("practice");
  }, []);

  const showQuestion = useCallback((q: GeneratedQuestion) => {
    currentQuestionRef.current = q;
    setCurrentQuestion(q);
    questionDisplayedAtPerfRef.current = performance.now();
    questionDisplayedAtIsoRef.current = new Date().toISOString();
    instructionAudioDurationRef.current = 0;
    processingAnswerRef.current = false;
  }, []);

  const recordInstructionAudioDuration = useCallback((durationMs: number) => {
    instructionAudioDurationRef.current = durationMs;
  }, []);

  const recordQuestionData = useCallback(
    (
      q: GeneratedQuestion,
      selectedOptionIndex: number | null,
      correct: boolean | null,
      responseTimeMs: number | null,
    ) => {
      const isPreviousRuleError =
        q.isConflictTrial &&
        selectedOptionIndex !== null &&
        correct === false &&
        selectedOptionIndex === q.previousRuleOptionIndex;

      questionsDataRef.current = [
        ...questionsDataRef.current,
        {
          questionId: q.id,
          questionNumber: q.questionNumber,
          activeRule: q.activeRule,
          previousRule: q.previousRule,
          target: q.target,
          references: q.references,
          answerOptionOrder: q.answerOptionOrder,
          correctAnswerIndex: q.correctOptionIndex,
          previousRuleAnswerIndex: q.previousRuleOptionIndex,
          selectedAnswerIndex: selectedOptionIndex,
          wasCorrect: correct,
          isInitialTrial: q.trialType === "initial",
          isSwitchTrial: q.trialType === "switch",
          isMaintenanceTrial: q.trialType === "maintenance",
          isConflictTrial: q.isConflictTrial,
          isPreviousRuleError,
          ruleCueDisplayedAt: questionDisplayedAtIsoRef.current,
          targetDisplayedAt: questionDisplayedAtIsoRef.current,
          answeredAt: responseTimeMs !== null ? new Date().toISOString() : null,
          responseTimeMs,
          instructionAudioDurationMs: instructionAudioDurationRef.current,
        },
      ];
    },
    [],
  );

  const finalizeAttempt = useCallback(
    (reason: CompletionStatus, elapsedMs: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;

      const inFlight = currentQuestionRef.current;
      if (
        reason === "timeout" &&
        inFlight &&
        !questionsDataRef.current.some((q) => q.questionId === inFlight.id)
      ) {
        recordQuestionData(inFlight, null, null, null);
      }

      const questions = questionsDataRef.current;
      const correctAnswers = questions.filter((q) => q.wasCorrect === true).length;
      const incorrectAnswers = questions.filter((q) => q.wasCorrect === false).length;
      const unansweredQuestions = questions.filter((q) => q.selectedAnswerIndex === null).length;
      const questionsAttempted = questions.filter((q) => q.selectedAnswerIndex !== null).length;
      const switchCost = computeSwitchCost(questions);
      const previousRuleErrors = computePreviousRuleErrors(questions);

      const attempt: SwitchMasterAttemptData = {
        attemptId: attemptIdRef.current,
        participantId,
        ageMonths,
        assessmentVersion: config.gameVersion,
        questionGeneratorVersion: config.questionGeneratorVersion,
        randomizationSeed: seedRef.current,
        language: config.language,
        timestamp: assessmentStartedAtRef.current ?? new Date().toISOString(),
        deviceType: device.deviceType,
        viewportWidthPx: device.viewportWidthPx,
        viewportHeightPx: device.viewportHeightPx,

        questionsAttempted,
        correctAnswers,
        incorrectAnswers,
        unansweredQuestions,
        finalScore: computeFinalScore({ correctAnswers, pointsPerCorrect: config.pointsPerCorrect }),

        overallAccuracy: computeOverallAccuracy(questions),
        switchAccuracy: computeSwitchAccuracy(questions),
        maintenanceAccuracy: computeMaintenanceAccuracy(questions),
        conflictSwitchAccuracy: computeConflictSwitchAccuracy(questions),
        nonConflictSwitchAccuracy: computeNonConflictSwitchAccuracy(questions),

        meanCorrectSwitchResponseTimeMs: switchCost.meanCorrectSwitchResponseTimeMs,
        meanCorrectMaintenanceResponseTimeMs: switchCost.meanCorrectMaintenanceResponseTimeMs,
        medianCorrectSwitchResponseTimeMs: switchCost.medianCorrectSwitchResponseTimeMs,
        medianCorrectMaintenanceResponseTimeMs: switchCost.medianCorrectMaintenanceResponseTimeMs,
        estimatedSwitchCostMs: switchCost.estimatedSwitchCostMs,

        previousRuleErrorCount: previousRuleErrors.count,
        previousRuleErrorRate: previousRuleErrors.rate,
        attemptedConflictSwitchTrials: previousRuleErrors.attemptedConflictSwitchTrials,

        ruleAccuracy: computeRuleAccuracy(questions),

        totalElapsedTimeMs: Math.round(elapsedMs),
        completionStatus: reason,
        wasInterrupted: wasInterruptedRef.current,

        questions,
      };

      setFinalAttempt(attempt);
      setPhase("results");
      onComplete?.(attempt);
    },
    [ageMonths, config, device, onComplete, participantId, recordQuestionData],
  );

  const beginAssessment = useCallback(() => {
    finishedRef.current = false;
    processingAnswerRef.current = false;
    wasInterruptedRef.current = false;
    questionsDataRef.current = [];
    questionIndexRef.current = 0;
    setQuestionIndex(0);
    setRemainingSeconds(config.totalDurationSec);

    const { seed, questions } = generateFullQuestionSet();
    seedRef.current = seed;
    questionsRef.current = questions;

    assessmentStartedAtRef.current = new Date().toISOString();
    assessmentStartPerfRef.current = performance.now();
    setPhase("playing");
    showQuestion(questions[0]);
  }, [config, showQuestion]);

  const skipPractice = useCallback(() => {
    beginAssessment();
  }, [beginAssessment]);

  const selectPracticeOption = useCallback(
    (optionIndex: number) => {
      if (!practiceQuestion || practiceFeedback !== null) return;
      setPracticeFeedback({
        selectedOptionIndex: optionIndex,
        correct: optionIndex === practiceQuestion.correctOptionIndex,
      });
    },
    [practiceQuestion, practiceFeedback],
  );

  const continuePractice = useCallback(() => {
    if (practiceFeedback === null) return;
    const nextIndex = practiceStepIndex + 1;
    if (nextIndex >= PRACTICE_RULE_ORDER.length) {
      beginAssessment();
      return;
    }
    setPracticeStepIndex(nextIndex);
    setPracticeQuestion(buildPracticeQuestion(PRACTICE_RULE_ORDER[nextIndex], undefined, Math.random() < 0.5));
    setPracticeFeedback(null);
  }, [beginAssessment, practiceFeedback, practiceStepIndex]);

  const selectOption = useCallback(
    (optionIndex: number) => {
      const activePhase = phaseRef.current;
      if (activePhase === "practice") {
        selectPracticeOption(optionIndex);
        return;
      }
      if (activePhase !== "playing") return;

      if (finishedRef.current || processingAnswerRef.current) return;

      const elapsedNow = performance.now() - assessmentStartPerfRef.current;
      if (elapsedNow / 1000 >= config.totalDurationSec) return;

      if (!currentQuestion) return;
      processingAnswerRef.current = true;

      const responseTimeMs = performance.now() - questionDisplayedAtPerfRef.current;
      const correct = optionIndex === currentQuestion.correctOptionIndex;

      setLastAnswer({
        questionId: currentQuestion.id,
        selectedOptionIndex: optionIndex,
        correct,
        timestamp: new Date().toISOString(),
        responseTimeMs,
      });
      recordQuestionData(currentQuestion, optionIndex, correct, responseTimeMs);

      const isLastQuestion = questionIndexRef.current + 1 >= config.totalQuestions;
      questionIndexRef.current += 1;
      setQuestionIndex(questionIndexRef.current);
      if (isLastQuestion) {
        finalizeAttempt("completed_all_questions", performance.now() - assessmentStartPerfRef.current);
      } else {
        showQuestion(questionsRef.current[questionIndexRef.current]);
      }
    },
    [config, currentQuestion, finalizeAttempt, recordQuestionData, selectPracticeOption, showQuestion],
  );

  const resetForNewAttempt = useCallback(() => {
    attemptIdRef.current = generateId();
    finishedRef.current = false;
    processingAnswerRef.current = false;
    wasInterruptedRef.current = false;
    currentQuestionRef.current = null;
    setFinalAttempt(null);
    setPhase("start");
    setQuestionIndex(0);
    questionIndexRef.current = 0;
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;
    const interval = setInterval(() => {
      const elapsedMs = performance.now() - assessmentStartPerfRef.current;
      const remaining = Math.max(0, config.totalDurationSec - elapsedMs / 1000);
      setRemainingSeconds(remaining);
      if (remaining <= 0 && !finishedRef.current) {
        finalizeAttempt("timeout", elapsedMs);
      }
    }, 100);
    return () => clearInterval(interval);
  }, [phase, config.totalDurationSec, finalizeAttempt]);

  useEffect(() => {
    function handleVisibilityChange() {
      if (document.hidden && phaseRef.current === "playing") {
        wasInterruptedRef.current = true;
      }
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  return {
    phase,
    practiceStepIndex,
    totalPracticeSteps: PRACTICE_RULE_ORDER.length,
    practiceQuestion,
    practiceFeedback,
    questionIndex,
    currentQuestion,
    remainingSeconds,
    lastAnswer,
    finalAttempt,
    beginPractice,
    skipPractice,
    continuePractice,
    selectOption,
    recordInstructionAudioDuration,
    resetForNewAttempt,
  };
}
