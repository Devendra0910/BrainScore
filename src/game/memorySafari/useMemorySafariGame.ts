import { useCallback, useEffect, useRef, useState } from "react";
import { buildSubtestRound } from "./gridBuilder";
import { computeMemoryBrainScore, computeSubtestScore } from "./scoring";
import type {
  AnimalId,
  GamePhase,
  MemorySafariAttemptData,
  MemorySafariConfig,
  SelectionEvent,
  SubtestAttemptData,
  SubtestConfig,
} from "./types";

function generateId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `attempt-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export interface UseMemorySafariGameOptions {
  childId: string;
  childAgeMonths: number;
  config: MemorySafariConfig;
  onComplete?: (attempt: MemorySafariAttemptData) => void;
}

interface RoundState {
  targetAnimalIds: AnimalId[];
  recognitionGridOrder: AnimalId[];
}

export function useMemorySafariGame({
  childId,
  childAgeMonths,
  config,
  onComplete,
}: UseMemorySafariGameOptions) {
  const [phase, setPhase] = useState<GamePhase>("introduction");
  const [subtestIndex, setSubtestIndex] = useState<0 | 1>(0);
  const [round, setRound] = useState<RoundState | null>(null);
  const [selectedIds, setSelectedIds] = useState<AnimalId[]>([]);
  const [memorisationRemainingMs, setMemorisationRemainingMs] = useState(0);
  const [recognitionRemainingMs, setRecognitionRemainingMs] = useState(0);
  const [completedResults, setCompletedResults] = useState<
    SubtestAttemptData[]
  >([]);
  const [finalAttempt, setFinalAttempt] =
    useState<MemorySafariAttemptData | null>(null);

  const subtestConfig: SubtestConfig = config.subtests[subtestIndex];

  // Refs that back timer logic / event capture so closures never go stale.
  const attemptIdRef = useRef(generateId());
  const assessmentStartedAtRef = useRef<string | null>(null);
  const assessmentStartPerfRef = useRef<number>(0);
  const endTimestampRef = useRef<number>(0);
  const recognitionStartPerfRef = useRef<number>(0);
  const selectionEventsRef = useRef<SelectionEvent[]>([]);
  const firstSelectionMsRef = useRef<number | null>(null);
  const submittedRef = useRef(false);
  const wasInterruptedRef = useRef(false);
  const phaseRef = useRef<GamePhase>(phase);
  const pausedRemainingRef = useRef<number | null>(null);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const beginSubtest = useCallback(
    (index: 0 | 1) => {
      const cfg = config.subtests[index];
      const nextRound = buildSubtestRound(cfg.numTargetAnimals);
      setRound(nextRound);
      setSelectedIds([]);
      selectionEventsRef.current = [];
      firstSelectionMsRef.current = null;
      submittedRef.current = false;
      wasInterruptedRef.current = false;
      setSubtestIndex(index);
      setPhase("memorisation");
      const durationMs = cfg.memorisationDurationSec * 1000;
      endTimestampRef.current = Date.now() + durationMs;
      pausedRemainingRef.current = null;
      setMemorisationRemainingMs(durationMs);
    },
    [config],
  );

  const beginAssessment = useCallback(() => {
    assessmentStartedAtRef.current = new Date().toISOString();
    assessmentStartPerfRef.current = Date.now();
    beginSubtest(0);
  }, [beginSubtest]);

  const enterRecognitionPhase = useCallback(() => {
    const cfg = config.subtests[subtestIndex];
    const durationMs = cfg.recognitionDurationSec * 1000;
    recognitionStartPerfRef.current = Date.now();
    endTimestampRef.current = Date.now() + durationMs;
    pausedRemainingRef.current = null;
    setRecognitionRemainingMs(durationMs);
    setPhase("recognition");
  }, [config, subtestIndex]);

  const finishSubtest = useCallback(
    (timedOut: boolean) => {
      if (submittedRef.current) return;
      submittedRef.current = true;

      const currentRound = round;
      if (!currentRound) return;

      const recognitionTimeMs = Math.min(
        Date.now() - recognitionStartPerfRef.current,
        subtestConfig.recognitionDurationSec * 1000,
      );
      const recognitionTimeSeconds = timedOut
        ? subtestConfig.recognitionDurationSec
        : recognitionTimeMs / 1000;

      const targetSet = new Set(currentRound.targetAnimalIds);
      const selectedSet = new Set(selectedIds);
      const correctAnimalIds = currentRound.targetAnimalIds.filter((id) =>
        selectedSet.has(id),
      );
      const incorrectAnimalIds = selectedIds.filter((id) => !targetSet.has(id));
      const missedAnimalIds = currentRound.targetAnimalIds.filter(
        (id) => !selectedSet.has(id),
      );

      const score = computeSubtestScore({
        correctCount: correctAnimalIds.length,
        totalTargets: subtestConfig.numTargetAnimals,
        recognitionTimeSeconds,
      });

      const result: SubtestAttemptData = {
        subtestId: subtestConfig.id,
        numTargetAnimals: subtestConfig.numTargetAnimals,
        targetAnimalIds: currentRound.targetAnimalIds,
        recognitionGridOrder: currentRound.recognitionGridOrder,
        selectedAnimalIds: selectedIds,
        correctAnimalIds,
        incorrectAnimalIds,
        missedAnimalIds,
        timeToFirstSelectionMs: firstSelectionMsRef.current,
        selectionEvents: selectionEventsRef.current,
        selectionChangeCount: selectionEventsRef.current.length,
        recognitionTimeMs: Math.round(recognitionTimeMs),
        timedOut,
        wasInterrupted: wasInterruptedRef.current,
        accuracyPercentage: score.accuracyPercentage,
        accuracyScore: score.accuracyScore,
        speedScore: score.speedScore,
        finalScore: score.finalScore,
      };

      setCompletedResults((prev) => {
        const next = [...prev, result];

        if (subtestIndex === 0) {
          setPhase("interstitial");
        } else {
          const q1 = next.find((r) => r.subtestId === "q1_1") ?? next[0];
          const q2 = next.find((r) => r.subtestId === "q1_2") ?? next[1];
          const finalMemoryBrainScore = computeMemoryBrainScore({
            q1_1Score: q1.finalScore,
            q1_1Weight: config.subtests[0].weight,
            q1_2Score: q2.finalScore,
            q1_2Weight: config.subtests[1].weight,
          });
          const anyInterrupted = next.some((r) => r.wasInterrupted);
          const attempt: MemorySafariAttemptData = {
            attemptId: attemptIdRef.current,
            childId,
            childAgeMonths,
            assessmentTimestamp:
              assessmentStartedAtRef.current ?? new Date().toISOString(),
            gameVersion: config.gameVersion,
            scoringAlgorithmVersion: config.scoringAlgorithmVersion,
            subtests: next,
            q1_1Score: q1.finalScore,
            q1_2Score: q2.finalScore,
            finalMemoryBrainScore,
            totalAssessmentDurationMs: Math.round(
              Date.now() - assessmentStartPerfRef.current,
            ),
            completionStatus: anyInterrupted ? "interrupted" : "completed",
          };
          setFinalAttempt(attempt);
          setPhase("results");
          onComplete?.(attempt);
        }

        return next;
      });
    },
    [
      round,
      selectedIds,
      subtestConfig,
      subtestIndex,
      config,
      childId,
      childAgeMonths,
      onComplete,
    ],
  );

  const continueAfterInterstitial = useCallback(() => {
    beginSubtest(1);
  }, [beginSubtest]);

  const toggleSelect = useCallback(
    (animalId: AnimalId) => {
      if (phaseRef.current !== "recognition") return;
      setSelectedIds((prev) => {
        const isSelected = prev.includes(animalId);
        if (!isSelected && prev.length >= subtestConfig.numTargetAnimals) {
          return prev; // prevent selecting more than required
        }
        const elapsedMs = Date.now() - recognitionStartPerfRef.current;
        if (firstSelectionMsRef.current === null && !isSelected) {
          firstSelectionMsRef.current = elapsedMs;
        }
        selectionEventsRef.current = [
          ...selectionEventsRef.current,
          {
            animalId,
            action: isSelected ? "deselect" : "select",
            elapsedMs,
            timestamp: new Date().toISOString(),
          },
        ];
        return isSelected
          ? prev.filter((id) => id !== animalId)
          : [...prev, animalId];
      });
    },
    [subtestConfig],
  );

  const submitManually = useCallback(() => {
    if (selectedIds.length !== subtestConfig.numTargetAnimals) return;
    finishSubtest(false);
  }, [finishSubtest, selectedIds.length, subtestConfig.numTargetAnimals]);

  const resetForNewAttempt = useCallback(() => {
    attemptIdRef.current = generateId();
    setCompletedResults([]);
    setFinalAttempt(null);
    setPhase("introduction");
    setSubtestIndex(0);
    setRound(null);
    setSelectedIds([]);
  }, []);

  // Countdown ticking, driven by an absolute end timestamp so drift/
  // backgrounding never desyncs the displayed time from real elapsed time.
  useEffect(() => {
    if (phase !== "memorisation" && phase !== "recognition") return;
    const interval = setInterval(() => {
      if (pausedRemainingRef.current !== null) return;
      const remaining = Math.max(0, endTimestampRef.current - Date.now());
      if (phase === "memorisation") {
        setMemorisationRemainingMs(remaining);
        if (remaining <= 0) {
          enterRecognitionPhase();
        }
      } else {
        setRecognitionRemainingMs(remaining);
        if (remaining <= 0) {
          finishSubtest(true);
        }
      }
    }, 100);
    return () => clearInterval(interval);
  }, [phase, enterRecognitionPhase, finishSubtest]);

  // Pause the active timer while the tab/app is backgrounded, and flag the
  // subtest as interrupted, instead of silently burning the child's time.
  useEffect(() => {
    function handleVisibilityChange() {
      const activePhase = phaseRef.current;
      if (activePhase !== "memorisation" && activePhase !== "recognition") {
        return;
      }
      if (document.hidden) {
        pausedRemainingRef.current = Math.max(
          0,
          endTimestampRef.current - Date.now(),
        );
        wasInterruptedRef.current = true;
      } else if (pausedRemainingRef.current !== null) {
        endTimestampRef.current = Date.now() + pausedRemainingRef.current;
        pausedRemainingRef.current = null;
      }
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  return {
    phase,
    subtestIndex,
    subtestConfig,
    targetAnimalIds: round?.targetAnimalIds ?? [],
    recognitionGridOrder: round?.recognitionGridOrder ?? [],
    selectedIds,
    memorisationRemainingMs,
    recognitionRemainingMs,
    completedResults,
    finalAttempt,
    beginAssessment,
    toggleSelect,
    submitManually,
    continueAfterInterstitial,
    resetForNewAttempt,
  };
}
