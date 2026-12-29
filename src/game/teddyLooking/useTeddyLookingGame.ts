import { useCallback, useEffect, useRef, useState } from "react";
import { generateFullQuestionSet, generateQuestionForLevel } from "./generators";
import { computeAccuracy, computeFinalScore } from "./scoring";
import type {
  AnswerEvent,
  CompletionStatus,
  DeviceType,
  GamePhase,
  GeneratedQuestion,
  QuestionAttemptData,
  TeddyLookingAttemptData,
  TeddyLookingConfig,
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

export interface UseTeddyLookingGameOptions {
  participantId: string;
  ageMonths: number;
  config: TeddyLookingConfig;
  device: DeviceInfo;
  onComplete?: (attempt: TeddyLookingAttemptData) => void;
}

export function useTeddyLookingGame({
  participantId,
  ageMonths,
  config,
  device,
  onComplete,
}: UseTeddyLookingGameOptions) {
  const [phase, setPhase] = useState<GamePhase>("start");
  const [practiceQuestion, setPracticeQuestion] = useState<GeneratedQuestion | null>(null);
  const [levelIndex, setLevelIndex] = useState(0); // 0-based, count of levels already answered
  const [currentQuestion, setCurrentQuestion] = useState<GeneratedQuestion | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(config.totalDurationSec);
  const [lastAnswer, setLastAnswer] = useState<AnswerEvent | null>(null);
  const [finalAttempt, setFinalAttempt] = useState<TeddyLookingAttemptData | null>(null);

  const attemptIdRef = useRef(generateId());
  const assessmentStartedAtRef = useRef<string | null>(null);
  const assessmentStartPerfRef = useRef<number>(0);
  const questionsRef = useRef<GeneratedQuestion[]>([]);
  const questionsDataRef = useRef<QuestionAttemptData[]>([]);
  const currentQuestionRef = useRef<GeneratedQuestion | null>(null);
  const questionDisplayedAtPerfRef = useRef<number>(0);
  const questionDisplayedAtIsoRef = useRef<string>("");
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
    processingAnswerRef.current = false;
  }, []);

  const recordQuestionData = useCallback(
    (
      q: GeneratedQuestion,
      selectedToyId: string | null,
      correct: boolean | null,
      responseTimeMs: number | null,
    ) => {
      questionsDataRef.current = [
        ...questionsDataRef.current,
        {
          questionId: q.id,
          level: q.level,
          generationSeed: q.seed,
          socialCueType: q.type,
          numberOfToys: q.toys.length,
          toyIds: q.toys.map((t) => t.toyId),
          toyPositions: q.toys.map((t) => ({ toyId: t.toyId, angleDeg: t.angleDeg, x: t.x, y: t.y })),
          targetToyId: q.targetToyId,
          selectedToyId,
          bearPositions: q.bears.map((b) => ({ characterId: b.characterId, x: b.x, y: b.y })),
          headOrientation: q.bears.map((b) => ({ characterId: b.characterId, yaw: b.headYaw, pitch: b.headPitch })),
          pupilDisplacement: q.bears.map((b) => ({ characterId: b.characterId, displacement: b.pupilDisplacement })),
          gazeDirectionDeg: q.bears.map((b) => ({ characterId: b.characterId, angleDeg: b.pupilDirectionDeg })),
          numberOfCharacters: q.bears.length,
          specifiedCharacterId: q.specifiedCharacterId,
          wasCorrect: correct,
          questionDisplayedAt: questionDisplayedAtIsoRef.current,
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

      // If a question was on screen but never answered when time ran out,
      // it must still appear in the data — distinctly, as unanswered.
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
      const unansweredQuestions = questions.filter((q) => q.selectedToyId === null).length;
      const questionsAttempted = questions.filter((q) => q.selectedToyId !== null).length;

      const attempt: TeddyLookingAttemptData = {
        attemptId: attemptIdRef.current,
        participantId,
        ageMonths,
        assessmentVersion: config.gameVersion,
        assetVersion: config.assetVersion,
        timestamp: assessmentStartedAtRef.current ?? new Date().toISOString(),
        deviceType: device.deviceType,
        viewportWidthPx: device.viewportWidthPx,
        viewportHeightPx: device.viewportHeightPx,

        questionsAttempted,
        correctAnswers,
        incorrectAnswers,
        unansweredQuestions,
        finalScore: computeFinalScore({ correctAnswers, pointsPerLevel: config.pointsPerLevel }),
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

  const selectToy = useCallback(
    (toyId: string) => {
      const activePhase = phaseRef.current;
      if (activePhase !== "practice" && activePhase !== "playing") return;

      if (activePhase === "practice") {
        if (!practiceQuestion) return;
        const correct = toyId === practiceQuestion.targetToyId;
        setLastAnswer({
          questionId: practiceQuestion.id,
          selectedToyId: toyId,
          correct,
          timestamp: new Date().toISOString(),
          responseTimeMs: 0,
        });
        // No penalty philosophy anywhere in this game — any practice answer
        // (right or wrong) proceeds straight into the real assessment.
        beginAssessment();
        return;
      }

      if (finishedRef.current || processingAnswerRef.current) return;

      // Stop accepting input the instant time has actually run out, even if
      // the rendered countdown hasn't re-painted yet.
      const elapsedNow = performance.now() - assessmentStartPerfRef.current;
      if (elapsedNow / 1000 >= config.totalDurationSec) return;

      if (!currentQuestion) return;
      processingAnswerRef.current = true;

      const responseTimeMs = performance.now() - questionDisplayedAtPerfRef.current;
      const correct = toyId === currentQuestion.targetToyId;

      setLastAnswer({
        questionId: currentQuestion.id,
        selectedToyId: toyId,
        correct,
        timestamp: new Date().toISOString(),
        responseTimeMs,
      });
      recordQuestionData(currentQuestion, toyId, correct, responseTimeMs);

      // Immediately advance regardless of correctness — no lives, no retries,
      // no elimination (spec section 3).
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

  // Continuous countdown, never reset between questions — only
  // beginAssessment resets the clock. Uses a monotonic high-resolution timer
  // (performance.now()) so elapsed-time math never jumps with wall-clock changes.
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

  // Flag (never pause) the clock on backgrounding — pausing during the
  // scored assessment is explicitly disallowed by the spec.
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
    selectToy,
    resetForNewAttempt,
  };
}
