import { useCallback, useEffect, useRef, useState } from "react";
import { buildLevelRound } from "./gridBuilder";
import { generateSeed } from "./random";
import { computeLiveRemainingSeconds, computeToyHuntScore } from "./scoring";
import type {
  DeviceCapability,
  GamePhase,
  LevelAttemptData,
  SelectionEvent,
  ToyDefinition,
  ToyHuntAttemptData,
  ToyHuntConfig,
} from "./types";

function generateId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `attempt-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

const PRACTICE_OBJECT_COUNT = 4;

export interface UseToyHuntGameOptions {
  participantId: string;
  ageMonths: number;
  config: ToyHuntConfig;
  library: ToyDefinition[];
  deviceCapability: DeviceCapability;
  onComplete?: (attempt: ToyHuntAttemptData) => void;
}

export interface FlashState {
  objectId: string;
  key: number;
}

export function useToyHuntGame({
  participantId,
  ageMonths,
  config,
  library,
  deviceCapability,
  onComplete,
}: UseToyHuntGameOptions) {
  const [phase, setPhase] = useState<GamePhase>("start");
  const [levelIndex, setLevelIndex] = useState(0);
  const [round, setRound] = useState(() =>
    buildLevelRound(library, PRACTICE_OBJECT_COUNT),
  );
  const [levelsCompleted, setLevelsCompleted] = useState(0);
  const [totalIncorrectSelections, setTotalIncorrectSelections] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(
    config.maxDurationSec,
  );
  const [flash, setFlash] = useState<FlashState | null>(null);
  const [finalAttempt, setFinalAttempt] = useState<ToyHuntAttemptData | null>(
    null,
  );

  const attemptIdRef = useRef(generateId());
  const assessmentStartedAtRef = useRef<string | null>(null);
  const assessmentStartPerfRef = useRef<number>(0);
  const levelStartPerfRef = useRef<number>(0);
  const levelSelectionsRef = useRef<SelectionEvent[]>([]);
  const levelFirstSelectionMsRef = useRef<number | null>(null);
  const levelIncorrectCountRef = useRef(0);
  const levelsDataRef = useRef<LevelAttemptData[]>([]);
  const totalCorrectRef = useRef(0);
  const totalIncorrectRef = useRef(0);
  const finishedRef = useRef(false);
  const wasInterruptedRef = useRef(false);
  const phaseRef = useRef<GamePhase>(phase);
  const cellDimsRef = useRef({ width: 0, height: 0 });

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const setCellDimensions = useCallback((width: number, height: number) => {
    cellDimsRef.current = { width, height };
  }, []);

  const buildRoundForLevel = useCallback(
    (idx: number) => {
      const def = config.levels[idx];
      return buildLevelRound(library, def.objectsDisplayed, generateSeed());
    },
    [config, library],
  );

  const beginPractice = useCallback(() => {
    setRound(buildLevelRound(library, PRACTICE_OBJECT_COUNT, generateSeed()));
    setPhase("practice");
  }, [library]);

  const finalizeAttempt = useCallback(
    (
      completionStatus: "completed" | "timeout" | "interrupted",
      actualElapsedTimeSec: number,
    ) => {
      if (finishedRef.current) return;
      finishedRef.current = true;

      const score = computeToyHuntScore({
        levelsCompleted: totalCorrectRef.current,
        elapsedSeconds: actualElapsedTimeSec,
        incorrectSelections: totalIncorrectRef.current,
        maxDurationSec: config.maxDurationSec,
        incorrectPenaltySec: config.incorrectPenaltySec,
        pointsPerLevel: config.pointsPerLevel,
        timePenaltyDivisor: config.timePenaltyDivisor,
      });

      const attempt: ToyHuntAttemptData = {
        attemptId: attemptIdRef.current,
        participantId,
        ageMonths,
        assessmentVersion: config.gameVersion,
        assetLibraryVersion: config.assetLibraryVersion,
        timestamp: assessmentStartedAtRef.current ?? new Date().toISOString(),
        deviceType: deviceCapability.deviceType,
        viewportWidthPx: deviceCapability.viewportWidthPx,
        viewportHeightPx: deviceCapability.viewportHeightPx,

        levelsCompleted: totalCorrectRef.current,
        totalCorrectSelections: totalCorrectRef.current,
        totalIncorrectSelections: totalIncorrectRef.current,
        actualElapsedTimeSec: Math.round(actualElapsedTimeSec * 1000) / 1000,
        effectiveElapsedTimeSec: score.effectiveTimeSec,
        totalTimePenalty: score.timePenalty,
        baseScore: score.baseScore,
        finalScore: score.finalScore,

        completionStatus,
        wasInterrupted: wasInterruptedRef.current,

        levels: levelsDataRef.current,
      };

      setFinalAttempt(attempt);
      setPhase("results");
      onComplete?.(attempt);
    },
    [ageMonths, config, deviceCapability, onComplete, participantId],
  );

  const startLevel = useCallback(
    (idx: number) => {
      levelStartPerfRef.current = Date.now();
      levelSelectionsRef.current = [];
      levelFirstSelectionMsRef.current = null;
      levelIncorrectCountRef.current = 0;
      setLevelIndex(idx);
      setRound(buildRoundForLevel(idx));
    },
    [buildRoundForLevel],
  );

  const beginAssessment = useCallback(() => {
    finishedRef.current = false;
    wasInterruptedRef.current = false;
    totalCorrectRef.current = 0;
    totalIncorrectRef.current = 0;
    levelsDataRef.current = [];
    setLevelsCompleted(0);
    setTotalIncorrectSelections(0);
    setRemainingSeconds(config.maxDurationSec);
    assessmentStartedAtRef.current = new Date().toISOString();
    assessmentStartPerfRef.current = Date.now();
    setPhase("playing");
    startLevel(0);
  }, [config.maxDurationSec, startLevel]);

  const recordLevelAndAdvance = useCallback(() => {
    const def = config.levels[levelIndex];
    const completionTimeMs = Date.now() - levelStartPerfRef.current;

    const levelData: LevelAttemptData = {
      levelNumber: def.level,
      rows: def.rows,
      cols: def.cols,
      targetObjectId: round.targetObjectId,
      gridObjectIds: round.gridObjectIds,
      targetPosition: round.targetPosition,
      gridCellWidthPx: cellDimsRef.current.width,
      gridCellHeightPx: cellDimsRef.current.height,
      levelStartTimestamp: new Date(levelStartPerfRef.current).toISOString(),
      timeToFirstSelectionMs: levelFirstSelectionMsRef.current,
      selections: levelSelectionsRef.current,
      incorrectSelectionsBeforeSuccess: levelIncorrectCountRef.current,
      totalLevelCompletionTimeMs: completionTimeMs,
      completed: true,
    };
    levelsDataRef.current = [...levelsDataRef.current, levelData];
    totalCorrectRef.current += 1;
    setLevelsCompleted(totalCorrectRef.current);

    const isLastLevel = levelIndex + 1 >= config.totalLevels;
    if (isLastLevel) {
      const actualElapsed = (Date.now() - assessmentStartPerfRef.current) / 1000;
      finalizeAttempt("completed", actualElapsed);
    } else {
      startLevel(levelIndex + 1);
    }
  }, [config.levels, config.totalLevels, finalizeAttempt, levelIndex, round, startLevel]);

  const selectObject = useCallback(
    (objectId: string) => {
      const currentPhase = phaseRef.current;
      if (currentPhase !== "playing" && currentPhase !== "practice") return;
      if (finishedRef.current) return;

      // Re-check live remaining time at the moment of the tap, not a
      // possibly-stale rendered value, so rapid taps can't sneak in after
      // time has actually run out.
      if (currentPhase === "playing") {
        const elapsedNow =
          (Date.now() - assessmentStartPerfRef.current) / 1000;
        const liveRemaining = computeLiveRemainingSeconds({
          elapsedSeconds: elapsedNow,
          incorrectSelections: totalIncorrectRef.current,
          maxDurationSec: config.maxDurationSec,
          incorrectPenaltySec: config.incorrectPenaltySec,
        });
        if (liveRemaining <= 0) return;
      }

      const isCorrect = objectId === round.targetObjectId;
      const elapsedMs = Date.now() - levelStartPerfRef.current;

      if (currentPhase === "playing") {
        if (levelFirstSelectionMsRef.current === null) {
          levelFirstSelectionMsRef.current = elapsedMs;
        }
        levelSelectionsRef.current = [
          ...levelSelectionsRef.current,
          {
            objectId,
            correct: isCorrect,
            elapsedMs,
            timestamp: new Date().toISOString(),
          },
        ];
      }

      if (isCorrect) {
        if (currentPhase === "practice") {
          beginAssessment();
          return;
        }
        recordLevelAndAdvance();
        return;
      }

      // Incorrect: flash feedback, no reveal, no reshuffle, no advance.
      if (currentPhase === "playing") {
        levelIncorrectCountRef.current += 1;
        totalIncorrectRef.current += 1;
        setTotalIncorrectSelections(totalIncorrectRef.current);
      }
      setFlash({ objectId, key: Date.now() });
    },
    [beginAssessment, config, recordLevelAndAdvance, round.targetObjectId],
  );

  const skipPractice = useCallback(() => {
    beginAssessment();
  }, [beginAssessment]);

  const resetForNewAttempt = useCallback(() => {
    attemptIdRef.current = generateId();
    finishedRef.current = false;
    wasInterruptedRef.current = false;
    totalCorrectRef.current = 0;
    totalIncorrectRef.current = 0;
    levelsDataRef.current = [];
    setLevelsCompleted(0);
    setTotalIncorrectSelections(0);
    setRemainingSeconds(config.maxDurationSec);
    setFinalAttempt(null);
    setPhase("start");
    setLevelIndex(0);
  }, [config.maxDurationSec]);

  // Continuous 90s countdown, driven by real elapsed time + error penalty.
  // Never resets between levels — only `beginAssessment` resets the clock.
  useEffect(() => {
    if (phase !== "playing") return;
    const interval = setInterval(() => {
      const elapsedNow = (Date.now() - assessmentStartPerfRef.current) / 1000;
      const live = computeLiveRemainingSeconds({
        elapsedSeconds: elapsedNow,
        incorrectSelections: totalIncorrectRef.current,
        maxDurationSec: config.maxDurationSec,
        incorrectPenaltySec: config.incorrectPenaltySec,
      });
      setRemainingSeconds(live);
      if (live <= 0 && !finishedRef.current) {
        // Time ran out mid-level: record the in-progress level as incomplete.
        const def = config.levels[levelIndex];
        const levelData: LevelAttemptData = {
          levelNumber: def.level,
          rows: def.rows,
          cols: def.cols,
          targetObjectId: round.targetObjectId,
          gridObjectIds: round.gridObjectIds,
          targetPosition: round.targetPosition,
          gridCellWidthPx: cellDimsRef.current.width,
          gridCellHeightPx: cellDimsRef.current.height,
          levelStartTimestamp: new Date(
            levelStartPerfRef.current,
          ).toISOString(),
          timeToFirstSelectionMs: levelFirstSelectionMsRef.current,
          selections: levelSelectionsRef.current,
          incorrectSelectionsBeforeSuccess: levelIncorrectCountRef.current,
          totalLevelCompletionTimeMs: null,
          completed: false,
        };
        levelsDataRef.current = [...levelsDataRef.current, levelData];
        finalizeAttempt("timeout", elapsedNow);
      }
    }, 100);
    return () => clearInterval(interval);
  }, [phase, config, levelIndex, round, finalizeAttempt]);

  // Flag (but don't pause) the clock on backgrounding — this is a timed
  // attention assessment and must not be pausable, but we still mark the
  // attempt so downstream consumers can discount it.
  useEffect(() => {
    function handleVisibilityChange() {
      if (document.hidden && phaseRef.current === "playing") {
        wasInterruptedRef.current = true;
      }
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange,
      );
  }, []);

  return {
    phase,
    levelIndex,
    currentLevelDef: config.levels[levelIndex],
    round,
    levelsCompleted,
    totalIncorrectSelections,
    remainingSeconds,
    liveScore: levelsCompleted * config.pointsPerLevel,
    flash,
    finalAttempt,
    beginPractice,
    skipPractice,
    selectObject,
    setCellDimensions,
    resetForNewAttempt,
  };
}
