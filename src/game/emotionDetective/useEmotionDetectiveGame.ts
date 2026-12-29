import { useCallback, useEffect, useRef, useState } from "react";
import { generateFullQuestionSet, generateQuestionForLevel } from "./generators";
import { computeAccuracy, computeFinalScore, computeSubdomainScore } from "./scoring";
import type {
  AnswerEvent,
  CompletionStatus,
  DeviceType,
  EmotionDetectiveAttemptData,
  EmotionDetectiveConfig,
  GamePhase,
  GeneratedQuestion,
  QuestionAttemptData,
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

export interface UseEmotionDetectiveGameOptions {
  participantId: string;
  ageMonths: number;
  config: EmotionDetectiveConfig;
  device: DeviceInfo;
  onComplete?: (attempt: EmotionDetectiveAttemptData) => void;
}

export function useEmotionDetectiveGame({
  participantId,
  ageMonths,
  config,
  device,
  onComplete,
}: UseEmotionDetectiveGameOptions) {
  const [phase, setPhase] = useState<GamePhase>("start");
  const [practiceQuestion, setPracticeQuestion] = useState<GeneratedQuestion | null>(null);
  const [levelIndex, setLevelIndex] = useState(0); // 0-based, count of levels already answered
  const [currentQuestion, setCurrentQuestion] = useState<GeneratedQuestion | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(config.totalDurationSec);
  const [lastAnswer, setLastAnswer] = useState<AnswerEvent | null>(null);
  const [finalAttempt, setFinalAttempt] = useState<EmotionDetectiveAttemptData | null>(null);

  const attemptIdRef = useRef(generateId());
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
  const levelIndexRef = useRef(0);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const beginPractice = useCallback(() => {
    setPracticeQuestion(generateQuestionForLevel(1));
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

  /** Spoken instructions must not silently eat into the child's measured
   * response time — the duration is recorded alongside it instead, so
   * analysis can exclude it per spec section 12. */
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
      questionsDataRef.current = [
        ...questionsDataRef.current,
        {
          questionId: q.id,
          level: q.level,
          subdomain: q.subdomain,
          targetEmotion: q.options[q.correctOptionIndex].emotion,
          distractorEmotions: q.options
            .filter((_, i) => i !== q.correctOptionIndex)
            .map((o) => o.emotion),
          characterIds: q.options.map((o) => o.characterId),
          expressionIntensity: q.options[q.correctOptionIndex].intensity,
          scenarioId: q.scenarioId,
          generationSeed: q.seed,
          answerOptionOrder: q.options.map((_, i) => i),
          correctAnswerIndex: q.correctOptionIndex,
          selectedAnswerIndex: selectedOptionIndex,
          wasCorrect: correct,
          questionDisplayedAt: questionDisplayedAtIsoRef.current,
          instructionAudioDurationMs: instructionAudioDurationRef.current,
          answeredAt: responseTimeMs !== null ? new Date().toISOString() : null,
          responseTimeMs,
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

      const attempt: EmotionDetectiveAttemptData = {
        attemptId: attemptIdRef.current,
        participantId,
        ageMonths,
        assessmentVersion: config.gameVersion,
        assetVersion: config.assetVersion,
        language: config.language,
        timestamp: assessmentStartedAtRef.current ?? new Date().toISOString(),
        deviceType: device.deviceType,
        viewportWidthPx: device.viewportWidthPx,
        viewportHeightPx: device.viewportHeightPx,

        questionsAttempted,
        correctAnswers,
        incorrectAnswers,
        unansweredQuestions,
        finalScore: computeFinalScore({ correctAnswers, pointsPerLevel: config.pointsPerLevel }),
        recognitionScore: computeSubdomainScore(questions, "recognition"),
        discriminationScore: computeSubdomainScore(questions, "discrimination"),
        understandingScore: computeSubdomainScore(questions, "understanding"),
        responseAccuracy: computeAccuracy({ correctAnswers, questionsAttempted }),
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
    levelIndexRef.current = 0;
    setLevelIndex(0);
    setRemainingSeconds(config.totalDurationSec);

    questionsRef.current = generateFullQuestionSet(config.totalLevels);

    assessmentStartedAtRef.current = new Date().toISOString();
    assessmentStartPerfRef.current = performance.now();
    setPhase("playing");
    showQuestion(questionsRef.current[0]);
  }, [config, showQuestion]);

  const skipPractice = useCallback(() => {
    beginAssessment();
  }, [beginAssessment]);

  const selectOption = useCallback(
    (optionIndex: number) => {
      const activePhase = phaseRef.current;
      if (activePhase !== "practice" && activePhase !== "playing") return;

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
        beginAssessment();
        return;
      }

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

      const isLastLevel = levelIndexRef.current + 1 >= config.totalLevels;
      levelIndexRef.current += 1;
      setLevelIndex(levelIndexRef.current);
      if (isLastLevel) {
        finalizeAttempt("completed_all_levels", performance.now() - assessmentStartPerfRef.current);
      } else {
        showQuestion(questionsRef.current[levelIndexRef.current]);
      }
    },
    [config, currentQuestion, finalizeAttempt, practiceQuestion, recordQuestionData, showQuestion, beginAssessment],
  );

  const resetForNewAttempt = useCallback(() => {
    attemptIdRef.current = generateId();
    finishedRef.current = false;
    processingAnswerRef.current = false;
    wasInterruptedRef.current = false;
    currentQuestionRef.current = null;
    setFinalAttempt(null);
    setPhase("start");
    setLevelIndex(0);
    levelIndexRef.current = 0;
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
    practiceQuestion,
    levelIndex,
    currentQuestion,
    remainingSeconds,
    lastAnswer,
    finalAttempt,
    beginPractice,
    skipPractice,
    selectOption,
    recordInstructionAudioDuration,
    resetForNewAttempt,
  };
}
