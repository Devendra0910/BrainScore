import { useCallback, useEffect, useRef, useState } from "react";
import { localize, SPEECH_LANG_CODE } from "./config";
import { generateFullQuestionSet, generateQuestionForLevel } from "./generators";
import {
  classifyError,
  computeAccuracy,
  computeFinalScore,
  computeSubdomainScore,
  countCorrectObjects,
  countCorrectPositions,
  evaluateResponse,
  refineErrorClassification,
} from "./scoring";
import type {
  CompletionStatus,
  DeviceType,
  FollowInstructionsAttemptData,
  FollowInstructionsConfig,
  GamePhase,
  GeneratedQuestion,
  Language,
  QuestionAttemptData,
  QuestionCompletionStatus,
  SelectionEvent,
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
  correct: boolean;
}

export interface UseFollowInstructionsGameOptions {
  participantId: string;
  ageMonths: number;
  config: FollowInstructionsConfig;
  device: DeviceInfo;
  onComplete?: (attempt: FollowInstructionsAttemptData) => void;
}

/** Fire-and-forget spoken instruction playback. Gracefully degrades to an
 * immediate "finished" callback when speech synthesis is unavailable (spec
 * section 19: "handle audio playback failures gracefully") — this is also
 * exactly what jsdom test environments see, so gameplay logic is testable
 * without a real speech engine. */
function speakInstruction(text: string, langCode: string, onEnd: () => void): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    onEnd();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = langCode;
    utterance.rate = 0.95;
    utterance.onend = () => onEnd();
    utterance.onerror = () => onEnd();
    window.speechSynthesis.speak(utterance);
  } catch {
    onEnd();
  }
}

const PRACTICE_LEVELS = [1, 7]; // spec section 17: one single-step, one two-step

export function useFollowInstructionsGame({
  participantId,
  ageMonths,
  config,
  device,
  onComplete,
}: UseFollowInstructionsGameOptions) {
  const [phase, setPhase] = useState<GamePhase>("start");
  const [language, setLanguage] = useState<Language>(config.language);

  const [practiceStepIndex, setPracticeStepIndex] = useState(0);
  const [practiceQuestion, setPracticeQuestion] = useState<GeneratedQuestion | null>(null);
  const [practiceSelections, setPracticeSelections] = useState<string[]>([]);
  const [practiceFeedback, setPracticeFeedback] = useState<PracticeFeedback | null>(null);
  const [practiceSelectionEnabled, setPracticeSelectionEnabled] = useState(false);

  const [questionIndex, setQuestionIndex] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<GeneratedQuestion | null>(null);
  const [currentSelections, setCurrentSelections] = useState<string[]>([]);
  const [selectionEnabled, setSelectionEnabled] = useState(false);
  const [replayCount, setReplayCount] = useState(0);
  const [activeRemainingSeconds, setActiveRemainingSeconds] = useState(config.activeResponseTimeBudgetSec);
  const [finalAttempt, setFinalAttempt] = useState<FollowInstructionsAttemptData | null>(null);

  const attemptIdRef = useRef(generateId());
  const seedRef = useRef(0);
  const assessmentStartedAtRef = useRef<string | null>(null);
  const assessmentStartPerfRef = useRef(0);
  const activeTimeAccumulatedRef = useRef(0);
  const activeTimerRunningSinceRef = useRef<number | null>(null);
  const budgetMs = config.activeResponseTimeBudgetSec * 1000;

  const questionsRef = useRef<GeneratedQuestion[]>([]);
  const questionsDataRef = useRef<QuestionAttemptData[]>([]);
  const currentQuestionRef = useRef<GeneratedQuestion | null>(null);
  const currentSelectionsRef = useRef<string[]>([]);
  const selectionEventsRef = useRef<SelectionEvent[]>([]);
  const questionDisplayedAtRef = useRef("");
  const audioStartAtRef = useRef<string | null>(null);
  const audioEndAtRef = useRef<string | null>(null);
  const firstSelectionAtRef = useRef<string | null>(null);
  const replayCountRef = useRef(0);
  const replayDurationRef = useRef(0);
  const questionIndexRef = useRef(0);
  const finishedRef = useRef(false);
  const wasInterruptedRef = useRef(false);
  const phaseRef = useRef<GamePhase>(phase);
  const languageRef = useRef<Language>(language);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  const pauseActiveTimer = useCallback(() => {
    if (activeTimerRunningSinceRef.current !== null) {
      activeTimeAccumulatedRef.current += performance.now() - activeTimerRunningSinceRef.current;
      activeTimerRunningSinceRef.current = null;
    }
  }, []);

  const resumeActiveTimer = useCallback(() => {
    if (activeTimerRunningSinceRef.current === null) {
      activeTimerRunningSinceRef.current = performance.now();
    }
  }, []);

  const activeElapsedMs = useCallback(() => {
    return (
      activeTimeAccumulatedRef.current +
      (activeTimerRunningSinceRef.current !== null ? performance.now() - activeTimerRunningSinceRef.current : 0)
    );
  }, []);

  /** Spec section 4: auto-play the instruction, disable selection + pause
   * the active timer until playback finishes, then enable selection and
   * (re)start the timer — the initial playback itself never counts against
   * the 90-second budget. */
  const showQuestion = useCallback(
    (q: GeneratedQuestion, mode: "practice" | "scored") => {
      currentQuestionRef.current = q;
      currentSelectionsRef.current = [];
      selectionEventsRef.current = [];
      firstSelectionAtRef.current = null;
      replayCountRef.current = 0;
      replayDurationRef.current = 0;
      questionDisplayedAtRef.current = new Date().toISOString();
      audioStartAtRef.current = new Date().toISOString();
      audioEndAtRef.current = null;
      setReplayCount(0);

      if (mode === "practice") {
        setPracticeQuestion(q);
        setPracticeSelections([]);
        setPracticeFeedback(null);
        setPracticeSelectionEnabled(false);
      } else {
        setCurrentQuestion(q);
        setCurrentSelections([]);
        setSelectionEnabled(false);
        pauseActiveTimer();
      }

      speakInstruction(localize(q.instruction, languageRef.current), SPEECH_LANG_CODE[languageRef.current], () => {
        audioEndAtRef.current = new Date().toISOString();
        if (mode === "practice") {
          setPracticeSelectionEnabled(true);
        } else {
          setSelectionEnabled(true);
          resumeActiveTimer();
        }
      });
    },
    [pauseActiveTimer, resumeActiveTimer],
  );

  const beginPractice = useCallback(() => {
    setPracticeStepIndex(0);
    showQuestion(generateQuestionForLevel(PRACTICE_LEVELS[0]), "practice");
    setPhase("practice");
  }, [showQuestion]);

  const buildQuestionRecord = useCallback(
    (q: GeneratedQuestion, selections: string[], completionStatus: QuestionCompletionStatus): QuestionAttemptData => {
      const correctness = completionStatus === "completed" ? evaluateResponse(q.expectedSequence, selections) : null;
      const base = classifyError(q.expectedSequence, selections, completionStatus);
      const errorClassification = refineErrorClassification(q.level, base);
      const audioEnd = audioEndAtRef.current;
      const finalAt = selectionEventsRef.current.at(-1)?.timestamp ?? null;
      const activeResponseTimeMs =
        audioEnd && finalAt ? new Date(finalAt).getTime() - new Date(audioEnd).getTime() : null;

      return {
        questionId: q.id,
        level: q.level,
        subdomain: q.subdomain,
        instructionTemplateId: q.instructionTemplateId,
        instructionLanguage: languageRef.current,
        instructionText: localize(q.instruction, languageRef.current),
        objects: q.objects,
        objectPositions: q.objectPositions,
        expectedSequence: q.expectedSequence,
        requiredSelections: q.requiredSelections,
        selections: selectionEventsRef.current,
        correctness,
        errorClassification,
        isSequenceError: errorClassification === "sequence_error",
        correctObjectCount: countCorrectObjects(q.expectedSequence, selections),
        correctPositionalCount: countCorrectPositions(q.expectedSequence, selections),
        replayCount: replayCountRef.current,
        replayDurationMs: Math.round(replayDurationRef.current),
        questionDisplayedAt: questionDisplayedAtRef.current,
        audioStartAt: audioStartAtRef.current,
        audioEndAt: audioEnd,
        firstSelectionAt: firstSelectionAtRef.current,
        finalSelectionAt: completionStatus === "completed" ? finalAt : null,
        activeResponseTimeMs: completionStatus === "completed" ? activeResponseTimeMs : null,
        completionStatus,
      };
    },
    [],
  );

  const finalizeAttempt = useCallback(
    (reason: CompletionStatus) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      pauseActiveTimer();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }

      const totalElapsedMs = performance.now() - assessmentStartPerfRef.current;
      const questions = questionsDataRef.current;

      const correctQuestions = questions.filter((q) => q.correctness === true).length;
      const incorrectQuestions = questions.filter((q) => q.correctness === false).length;
      const incompleteQuestions = questions.filter((q) => q.completionStatus === "incomplete").length;
      const unansweredQuestions = questions.filter((q) => q.completionStatus === "unanswered").length;
      const questionsCompleted = questions.filter((q) => q.completionStatus === "completed").length;
      const questionsAttempted = questions.filter((q) => q.selections.length > 0).length;
      const sequenceErrorCount = questions.filter((q) => q.isSequenceError).length;
      const totalInstructionReplays = questions.reduce((sum, q) => sum + q.replayCount, 0);

      const attempt: FollowInstructionsAttemptData = {
        attemptId: attemptIdRef.current,
        participantId,
        ageMonths,
        assessmentVersion: config.gameVersion,
        questionGeneratorVersion: config.questionGeneratorVersion,
        assetVersion: config.assetVersion,
        audioVersion: config.audioVersion,
        language: languageRef.current,
        deviceType: device.deviceType,
        viewportWidthPx: device.viewportWidthPx,
        viewportHeightPx: device.viewportHeightPx,
        randomizationSeed: seedRef.current,

        questionsAttempted,
        questionsCompleted,
        correctQuestions,
        incorrectQuestions,
        incompleteQuestions,
        unansweredQuestions,
        finalScore: computeFinalScore({ correctQuestions, pointsPerCorrect: config.pointsPerCorrect }),

        objectAttributeScore: computeSubdomainScore(questions, "object_attribute"),
        relationalScore: computeSubdomainScore(questions, "relational"),
        sequentialScore: computeSubdomainScore(questions, "sequential"),

        overallAccuracy: computeAccuracy({ correct: correctQuestions, attempted: questionsAttempted }),
        sequenceErrorCount,
        totalInstructionReplays,

        activeResponseTimeMs: Math.round(activeElapsedMs()),
        totalElapsedTimeMs: Math.round(totalElapsedMs),
        completionStatus: reason,
        wasInterrupted: wasInterruptedRef.current,

        questions,
      };

      setFinalAttempt(attempt);
      setPhase("results");
      onComplete?.(attempt);
    },
    [activeElapsedMs, ageMonths, config, device, onComplete, pauseActiveTimer, participantId],
  );

  /** Spec section 16: when the budget expires mid-question, preserve the
   * incomplete response and mark every not-yet-shown question unanswered. */
  const handleTimeout = useCallback(() => {
    const inFlight = currentQuestionRef.current;
    if (inFlight && !questionsDataRef.current.some((q) => q.questionId === inFlight.id)) {
      const status: QuestionCompletionStatus = currentSelectionsRef.current.length > 0 ? "incomplete" : "unanswered";
      questionsDataRef.current = [...questionsDataRef.current, buildQuestionRecord(inFlight, currentSelectionsRef.current, status)];
    }
    // However many questions have been recorded so far (completed, incomplete,
    // or just now as in-flight) tells us exactly where "not yet shown" starts —
    // more robust than re-deriving it from questionIndexRef, which has already
    // advanced past the in-flight question when this fires right after a
    // completion (see completeCurrentQuestion's post-increment budget check).
    const nextIndex = questionsDataRef.current.length;
    for (let i = nextIndex; i < questionsRef.current.length; i++) {
      const q = questionsRef.current[i];
      selectionEventsRef.current = [];
      audioEndAtRef.current = null;
      firstSelectionAtRef.current = null;
      replayCountRef.current = 0;
      replayDurationRef.current = 0;
      questionDisplayedAtRef.current = new Date().toISOString();
      audioStartAtRef.current = null;
      questionsDataRef.current = [...questionsDataRef.current, buildQuestionRecord(q, [], "unanswered")];
    }
    finalizeAttempt("timeout");
  }, [buildQuestionRecord, finalizeAttempt]);

  const completeCurrentQuestion = useCallback(() => {
    const q = currentQuestionRef.current!;
    questionsDataRef.current = [...questionsDataRef.current, buildQuestionRecord(q, currentSelectionsRef.current, "completed")];

    const isLast = questionIndexRef.current + 1 >= config.totalLevels;
    questionIndexRef.current += 1;
    setQuestionIndex(questionIndexRef.current);

    if (isLast) {
      finalizeAttempt("completed_all_questions");
      return;
    }
    if (activeElapsedMs() >= budgetMs) {
      handleTimeout();
      return;
    }
    showQuestion(questionsRef.current[questionIndexRef.current], "scored");
  }, [activeElapsedMs, buildQuestionRecord, budgetMs, config.totalLevels, finalizeAttempt, handleTimeout, showQuestion]);

  const beginAssessment = useCallback(() => {
    finishedRef.current = false;
    wasInterruptedRef.current = false;
    questionsDataRef.current = [];
    questionIndexRef.current = 0;
    setQuestionIndex(0);
    activeTimeAccumulatedRef.current = 0;
    activeTimerRunningSinceRef.current = null;
    setActiveRemainingSeconds(config.activeResponseTimeBudgetSec);

    seedRef.current = Math.floor(Math.random() * 2 ** 31);
    questionsRef.current = generateFullQuestionSet(config.totalLevels, seedRef.current);

    assessmentStartedAtRef.current = new Date().toISOString();
    assessmentStartPerfRef.current = performance.now();
    setPhase("playing");
    showQuestion(questionsRef.current[0], "scored");
  }, [config, showQuestion]);

  const skipPractice = useCallback(() => {
    beginAssessment();
  }, [beginAssessment]);

  const selectPracticeObject = useCallback(
    (objectId: string) => {
      if (!practiceQuestion || !practiceSelectionEnabled || practiceFeedback !== null) return;
      if (currentSelectionsRef.current.includes(objectId)) return;
      if (currentSelectionsRef.current.length >= practiceQuestion.requiredSelections) return;

      currentSelectionsRef.current = [...currentSelectionsRef.current, objectId];
      setPracticeSelections(currentSelectionsRef.current);

      if (currentSelectionsRef.current.length === practiceQuestion.requiredSelections) {
        setPracticeFeedback({ correct: evaluateResponse(practiceQuestion.expectedSequence, currentSelectionsRef.current) });
      }
    },
    [practiceFeedback, practiceQuestion, practiceSelectionEnabled],
  );

  const continuePractice = useCallback(() => {
    if (practiceFeedback === null) return;
    const nextStep = practiceStepIndex + 1;
    if (nextStep >= PRACTICE_LEVELS.length) {
      beginAssessment();
      return;
    }
    setPracticeStepIndex(nextStep);
    showQuestion(generateQuestionForLevel(PRACTICE_LEVELS[nextStep]), "practice");
  }, [beginAssessment, practiceFeedback, practiceStepIndex, showQuestion]);

  const selectObject = useCallback(
    (objectId: string) => {
      if (phaseRef.current === "practice") {
        selectPracticeObject(objectId);
        return;
      }
      if (phaseRef.current !== "playing" || finishedRef.current) return;
      if (!selectionEnabled) return;
      if (activeElapsedMs() >= budgetMs) return;
      const q = currentQuestionRef.current;
      if (!q) return;
      if (currentSelectionsRef.current.includes(objectId)) return;
      if (currentSelectionsRef.current.length >= q.requiredSelections) return;

      const now = new Date().toISOString();
      if (selectionEventsRef.current.length === 0) firstSelectionAtRef.current = now;
      selectionEventsRef.current = [...selectionEventsRef.current, { objectId, timestamp: now }];
      currentSelectionsRef.current = [...currentSelectionsRef.current, objectId];
      setCurrentSelections(currentSelectionsRef.current);

      if (currentSelectionsRef.current.length === q.requiredSelections) {
        completeCurrentQuestion();
      }
    },
    [activeElapsedMs, budgetMs, completeCurrentQuestion, selectPracticeObject, selectionEnabled],
  );

  const replayInstruction = useCallback(() => {
    const q = currentQuestionRef.current;
    if (!q || phaseRef.current !== "playing") return;
    if (replayCountRef.current >= config.allowReplayPerQuestion) return;
    replayCountRef.current += 1;
    setReplayCount(replayCountRef.current);
    const startedAt = performance.now();
    speakInstruction(localize(q.instruction, languageRef.current), SPEECH_LANG_CODE[languageRef.current], () => {
      replayDurationRef.current += performance.now() - startedAt;
    });
  }, [config.allowReplayPerQuestion]);

  const resetForNewAttempt = useCallback(() => {
    attemptIdRef.current = generateId();
    finishedRef.current = false;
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
      const remainingMs = Math.max(0, budgetMs - activeElapsedMs());
      setActiveRemainingSeconds(remainingMs / 1000);
      if (remainingMs <= 0 && !finishedRef.current) {
        handleTimeout();
      }
    }, 100);
    return () => clearInterval(interval);
  }, [phase, budgetMs, activeElapsedMs, handleTimeout]);

  useEffect(() => {
    function handleVisibilityChange() {
      if (document.hidden && (phaseRef.current === "playing" || phaseRef.current === "practice")) {
        wasInterruptedRef.current = true;
      }
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  return {
    phase,
    language,
    setLanguage,
    practiceStepIndex,
    totalPracticeSteps: PRACTICE_LEVELS.length,
    practiceQuestion,
    practiceSelections,
    practiceFeedback,
    practiceSelectionEnabled,
    questionIndex,
    currentQuestion,
    currentSelections,
    selectionEnabled,
    replayCount,
    maxReplaysPerQuestion: config.allowReplayPerQuestion,
    activeRemainingSeconds,
    finalAttempt,
    beginPractice,
    skipPractice,
    continuePractice,
    selectObject,
    replayInstruction,
    resetForNewAttempt,
  };
}
