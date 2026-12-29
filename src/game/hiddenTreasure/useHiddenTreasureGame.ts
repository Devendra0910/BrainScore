import { useCallback, useEffect, useRef, useState } from "react";
import {
  DEFAULT_LEVEL_CONFIGS,
  DIAMOND_REVEAL_MS,
  PRACTICE_DIAMOND_REVEAL_MS,
  PRACTICE_LEVEL_CONFIG,
} from "./config";
import { computeSwapFrame } from "./engine/animation";
import { allSlotPositions, slotPosition, type SlotPoint } from "./engine/layout";
import { generateValidatedLevelPlan } from "./validation";
import { computeAverageCorrectResponseTime, computeFinalScore } from "./scoring";
import { generateSeed } from "./random";
import type {
  CompletionStatus,
  DeviceType,
  GamePhase,
  HiddenTreasureAttemptData,
  HiddenTreasureConfig,
  LevelAttemptData,
  LevelConfig,
  LevelPhase,
  LevelPlan,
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

export interface UseHiddenTreasureGameOptions {
  participantId: string;
  ageMonths: number;
  config: HiddenTreasureConfig;
  levelConfigs?: LevelConfig[];
  device: DeviceInfo;
  onComplete?: (attempt: HiddenTreasureAttemptData) => void;
}

const TICK_MS = 16; // ~60fps

export function useHiddenTreasureGame({
  participantId,
  ageMonths,
  config,
  levelConfigs = DEFAULT_LEVEL_CONFIGS,
  device,
  onComplete,
}: UseHiddenTreasureGameOptions) {
  const [phase, setPhase] = useState<GamePhase>("start");
  const [levelPhase, setLevelPhase] = useState<LevelPhase>("reveal");
  const [levelIndex, setLevelIndex] = useState(0);
  const [currentPlan, setCurrentPlan] = useState<LevelPlan | null>(null);
  const [chestPositions, setChestPositions] = useState<Record<string, SlotPoint>>({});
  const [revealChestId, setRevealChestId] = useState<string | null>(null);
  const [selectionEnabled, setSelectionEnabled] = useState(false);
  const [practiceFeedback, setPracticeFeedback] = useState<PracticeFeedback | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(config.totalDurationSec);
  const [finalAttempt, setFinalAttempt] = useState<HiddenTreasureAttemptData | null>(null);

  const attemptIdRef = useRef(generateId());
  const seedRef = useRef(0);
  const startedAtIsoRef = useRef<string | null>(null);
  const startPerfRef = useRef(0);
  const isPracticeRef = useRef(false);

  const planRef = useRef<LevelPlan | null>(null);
  const arrangementRef = useRef<string[]>([]);
  const swapIndexRef = useRef(0);
  const swapStartPerfRef = useRef(0);
  const movementIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const assessmentIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const diamondRevealedAtRef = useRef("");
  const animationStartedAtRef = useRef<string | null>(null);
  const animationEndedAtRef = useRef<string | null>(null);
  const responseAvailableAtRef = useRef<string | null>(null);

  const levelsDataRef = useRef<LevelAttemptData[]>([]);
  const levelIndexRef = useRef(0);
  const finishedRef = useRef(false);
  const wasInterruptedRef = useRef(false);
  const phaseRef = useRef<GamePhase>(phase);
  const levelPhaseRef = useRef<LevelPhase>(levelPhase);
  const selectionEnabledRef = useRef(false);

  // Gating checks (duplicate-answer prevention, phase guards) read these refs
  // synchronously, sometimes from within the very same call stack that just
  // triggered a state update — a plain `useEffect` sync would still be
  // reading the *previous* value at that point, since effects only run after
  // the render commits. These setters update the ref immediately and queue
  // the state update for rendering, so gating is never one tick stale.
  const setPhaseSync = useCallback((value: GamePhase) => {
    phaseRef.current = value;
    setPhase(value);
  }, []);
  const setLevelPhaseSync = useCallback((value: LevelPhase) => {
    levelPhaseRef.current = value;
    setLevelPhase(value);
  }, []);
  const setSelectionEnabledSync = useCallback((value: boolean) => {
    selectionEnabledRef.current = value;
    setSelectionEnabled(value);
  }, []);

  const staticPositionsFor = useCallback((arrangement: string[], levelConfig: LevelConfig) => {
    const slots = allSlotPositions({ rows: levelConfig.rows, cols: levelConfig.cols });
    const next: Record<string, SlotPoint> = {};
    arrangement.forEach((chestId, slot) => {
      next[chestId] = slots[slot];
    });
    return next;
  }, []);

  const stopMovementInterval = useCallback(() => {
    if (movementIntervalRef.current !== null) {
      clearInterval(movementIntervalRef.current);
      movementIntervalRef.current = null;
    }
  }, []);

  const beginMovement = useCallback(
    (plan: LevelPlan) => {
      setLevelPhaseSync("movement");
      arrangementRef.current = plan.chestIds.slice();
      swapIndexRef.current = 0;
      swapStartPerfRef.current = performance.now();
      animationStartedAtRef.current = new Date().toISOString();

      if (plan.swaps.length === 0) {
        animationEndedAtRef.current = new Date().toISOString();
        responseAvailableAtRef.current = new Date().toISOString();
        setLevelPhaseSync("response");
        setSelectionEnabledSync(true);
        return;
      }

      movementIntervalRef.current = setInterval(() => {
        const swap = plan.swaps[swapIndexRef.current];
        const layout = { rows: plan.config.rows, cols: plan.config.cols };
        const posA = slotPosition(swap.slotA, layout);
        const posB = slotPosition(swap.slotB, layout);
        const elapsed = performance.now() - swapStartPerfRef.current;
        const t = Math.min(1, elapsed / plan.config.swapDurationMs);
        const frame = computeSwapFrame(posA, posB, t);

        const chestAtA = arrangementRef.current[swap.slotA];
        const chestAtB = arrangementRef.current[swap.slotB];
        setChestPositions((prev) => ({ ...prev, [chestAtA]: frame.fromA, [chestAtB]: frame.fromB }));

        if (t >= 1) {
          const tmp = arrangementRef.current[swap.slotA];
          arrangementRef.current[swap.slotA] = arrangementRef.current[swap.slotB];
          arrangementRef.current[swap.slotB] = tmp;

          const isLastSwap = swapIndexRef.current + 1 >= plan.swaps.length;
          if (isLastSwap) {
            stopMovementInterval();
            animationEndedAtRef.current = new Date().toISOString();
            setChestPositions(staticPositionsFor(arrangementRef.current, plan.config));
            responseAvailableAtRef.current = new Date().toISOString();
            setLevelPhaseSync("response");
            setSelectionEnabledSync(true);
          } else {
            swapIndexRef.current += 1;
            swapStartPerfRef.current = performance.now();
          }
        }
      }, TICK_MS);
    },
    [staticPositionsFor, stopMovementInterval],
  );

  const showLevel = useCallback(
    (plan: LevelPlan, practice: boolean) => {
      planRef.current = plan;
      setCurrentPlan(plan);
      isPracticeRef.current = practice;
      setSelectionEnabledSync(false);
      setPracticeFeedback(null);
      diamondRevealedAtRef.current = new Date().toISOString();
      animationStartedAtRef.current = null;
      animationEndedAtRef.current = null;
      responseAvailableAtRef.current = null;

      arrangementRef.current = plan.chestIds.slice();
      setChestPositions(staticPositionsFor(arrangementRef.current, plan.config));
      setRevealChestId(plan.treasureChestId);
      setLevelPhaseSync("reveal");

      const revealMs = practice ? PRACTICE_DIAMOND_REVEAL_MS : DIAMOND_REVEAL_MS;
      setTimeout(() => {
        setRevealChestId(null);
        beginMovement(plan);
      }, revealMs);
    },
    [beginMovement, staticPositionsFor],
  );

  const beginPractice = useCallback(() => {
    setPhaseSync("practice");
    showLevel(generateValidatedLevelPlan(PRACTICE_LEVEL_CONFIG, generateSeed()), true);
  }, [showLevel]);

  const retryPractice = useCallback(() => {
    showLevel(generateValidatedLevelPlan(PRACTICE_LEVEL_CONFIG, generateSeed()), true);
  }, [showLevel]);

  const recordLevel = useCallback(
    (plan: LevelPlan, selectedSlot: number | null, status: "correct" | "incorrect" | "unanswered") => {
      const selectedChestId = selectedSlot !== null ? arrangementRef.current[selectedSlot] ?? null : null;
      const respondedAt = status === "unanswered" ? null : new Date().toISOString();
      const responseLatencyMs =
        respondedAt && responseAvailableAtRef.current
          ? new Date(respondedAt).getTime() - new Date(responseAvailableAtRef.current).getTime()
          : null;

      const record: LevelAttemptData = {
        level: plan.level,
        chestCount: plan.config.chestCount,
        rows: plan.config.rows,
        cols: plan.config.cols,
        initialTreasurePosition: plan.initialTreasureSlot,
        treasureChestId: plan.treasureChestId,
        swaps: plan.swaps,
        treasureSwapCount: plan.treasureSwapCount,
        swapDurationMs: plan.config.swapDurationMs,
        animationStartedAt: animationStartedAtRef.current,
        animationEndedAt: animationEndedAtRef.current,
        finalArrangement: plan.finalArrangement,
        correctFinalPosition: plan.finalTreasureSlot,
        selectedChestId,
        selectedPosition: selectedSlot,
        correctness: status === "unanswered" ? null : status === "correct",
        diamondRevealedAt: diamondRevealedAtRef.current,
        responseAvailableAt: responseAvailableAtRef.current,
        respondedAt,
        responseLatencyMs,
        completionStatus: status,
      };
      levelsDataRef.current = [...levelsDataRef.current, record];
    },
    [],
  );

  const finalizeAttempt = useCallback(
    (reason: CompletionStatus) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      stopMovementInterval();
      if (assessmentIntervalRef.current !== null) {
        clearInterval(assessmentIntervalRef.current);
        assessmentIntervalRef.current = null;
      }

      const totalElapsedMs = performance.now() - startPerfRef.current;
      const levels = levelsDataRef.current;
      const correctAnswers = levels.filter((l) => l.completionStatus === "correct").length;
      const incorrectAnswers = levels.filter((l) => l.completionStatus === "incorrect").length;
      const unansweredLevels = levels.filter((l) => l.completionStatus === "unanswered").length;
      const levelsAttempted = levels.filter((l) => l.completionStatus !== "unanswered").length;

      const attempt: HiddenTreasureAttemptData = {
        attemptId: attemptIdRef.current,
        participantId,
        ageMonths,
        gameVersion: config.gameVersion,
        difficultyConfigVersion: config.difficultyConfigVersion,
        randomizationSeed: seedRef.current,
        deviceType: device.deviceType,
        viewportWidthPx: device.viewportWidthPx,
        viewportHeightPx: device.viewportHeightPx,
        language: config.language,

        startedAt: startedAtIsoRef.current ?? new Date().toISOString(),
        endedAt: new Date().toISOString(),
        totalElapsedTimeMs: Math.round(totalElapsedMs),

        levelsAttempted,
        correctAnswers,
        incorrectAnswers,
        unansweredLevels,
        finalScore: computeFinalScore({ correctAnswers, pointsPerCorrect: config.pointsPerCorrect }),

        completionStatus: reason,
        wasInterrupted: wasInterruptedRef.current,

        levels,
      };

      setFinalAttempt(attempt);
      setPhaseSync("results");
      onComplete?.(attempt);
    },
    [ageMonths, config, device, onComplete, participantId, stopMovementInterval],
  );

  const advanceOrFinish = useCallback(() => {
    const isLast = levelIndexRef.current + 1 >= config.totalLevels;
    levelIndexRef.current += 1;
    setLevelIndex(levelIndexRef.current);
    if (isLast) {
      finalizeAttempt("completed_all_levels");
      return;
    }
    const nextConfig = levelConfigs[levelIndexRef.current];
    showLevel(generateValidatedLevelPlan(nextConfig, seedRef.current + levelIndexRef.current * 104729), false);
  }, [config.totalLevels, finalizeAttempt, levelConfigs, showLevel]);

  const beginAssessment = useCallback(() => {
    finishedRef.current = false;
    wasInterruptedRef.current = false;
    levelsDataRef.current = [];
    levelIndexRef.current = 0;
    setLevelIndex(0);

    seedRef.current = generateSeed();
    startedAtIsoRef.current = new Date().toISOString();
    startPerfRef.current = performance.now();
    setRemainingSeconds(config.totalDurationSec);
    setPhaseSync("playing");
    showLevel(generateValidatedLevelPlan(levelConfigs[0], seedRef.current), false);

    assessmentIntervalRef.current = setInterval(() => {
      const elapsedMs = performance.now() - startPerfRef.current;
      const remaining = Math.max(0, config.totalDurationSec - elapsedMs / 1000);
      setRemainingSeconds(remaining);
      if (remaining <= 0 && !finishedRef.current) {
        handleTimeoutRef.current();
      }
    }, 100);
  }, [config.totalDurationSec, levelConfigs, showLevel]);

  const skipPractice = useCallback(() => {
    beginAssessment();
  }, [beginAssessment]);

  const selectPracticeChest = useCallback(
    (slot: number) => {
      if (levelPhaseRef.current !== "response" || !selectionEnabledRef.current || practiceFeedback !== null) return;
      const plan = planRef.current;
      if (!plan) return;
      setSelectionEnabledSync(false);
      const selectedChestId = arrangementRef.current[slot];
      setPracticeFeedback({ correct: selectedChestId === plan.treasureChestId });
    },
    [practiceFeedback],
  );

  const selectChest = useCallback(
    (slot: number) => {
      if (phaseRef.current === "practice") {
        selectPracticeChest(slot);
        return;
      }
      if (phaseRef.current !== "playing" || finishedRef.current) return;
      if (levelPhaseRef.current !== "response" || !selectionEnabledRef.current) return;
      const plan = planRef.current;
      if (!plan) return;

      setSelectionEnabledSync(false);
      const selectedChestId = arrangementRef.current[slot];
      const correct = selectedChestId === plan.treasureChestId;
      recordLevel(plan, slot, correct ? "correct" : "incorrect");
      advanceOrFinish();
    },
    [advanceOrFinish, recordLevel, selectPracticeChest],
  );

  // handleTimeout needs `recordLevel`/`finalizeAttempt`, which are declared after
  // `beginAssessment` reads a stable ref to them to avoid a circular dependency.
  const handleTimeoutRef = useRef<() => void>(() => {});
  useEffect(() => {
    handleTimeoutRef.current = () => {
      stopMovementInterval();
      const plan = planRef.current;
      if (plan && levelsDataRef.current.length === levelIndexRef.current) {
        recordLevel(plan, null, "unanswered");
      }
      for (let i = levelsDataRef.current.length; i < config.totalLevels; i++) {
        const cfg = levelConfigs[i];
        levelsDataRef.current = [
          ...levelsDataRef.current,
          {
            level: cfg.level,
            chestCount: cfg.chestCount,
            rows: cfg.rows,
            cols: cfg.cols,
            initialTreasurePosition: 0,
            treasureChestId: "",
            swaps: [],
            treasureSwapCount: 0,
            swapDurationMs: cfg.swapDurationMs,
            animationStartedAt: null,
            animationEndedAt: null,
            finalArrangement: [],
            correctFinalPosition: 0,
            selectedChestId: null,
            selectedPosition: null,
            correctness: null,
            diamondRevealedAt: "",
            responseAvailableAt: null,
            respondedAt: null,
            responseLatencyMs: null,
            completionStatus: "unanswered",
          },
        ];
      }
      finalizeAttempt("timeout");
    };
  }, [config.totalLevels, finalizeAttempt, levelConfigs, recordLevel, stopMovementInterval]);

  const resetForNewAttempt = useCallback(() => {
    attemptIdRef.current = generateId();
    finishedRef.current = false;
    wasInterruptedRef.current = false;
    planRef.current = null;
    setFinalAttempt(null);
    setPhaseSync("start");
    setLevelIndex(0);
    levelIndexRef.current = 0;
  }, []);

  useEffect(() => {
    function handleVisibilityChange() {
      if (document.hidden && (phaseRef.current === "playing" || phaseRef.current === "practice")) {
        wasInterruptedRef.current = true;
      }
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  useEffect(() => {
    return () => {
      stopMovementInterval();
      if (assessmentIntervalRef.current !== null) clearInterval(assessmentIntervalRef.current);
    };
  }, [stopMovementInterval]);

  return {
    phase,
    levelPhase,
    levelIndex,
    totalLevels: config.totalLevels,
    currentPlan,
    chestPositions,
    revealChestId,
    selectionEnabled,
    practiceFeedback,
    remainingSeconds,
    finalAttempt,
    beginPractice,
    retryPractice,
    skipPractice,
    selectChest,
    resetForNewAttempt,
    averageCorrectResponseTimeMs: finalAttempt ? computeAverageCorrectResponseTime(finalAttempt.levels) : null,
  };
}
