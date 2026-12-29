import { useMemo, useState } from "react";
import { usePatternPlanetGame } from "./usePatternPlanetGame";
import { mergeConfig } from "./config";
import { detectDeviceInfo } from "./deviceInfo";
import { StartScreen } from "./components/StartScreen";
import { GameplayScreen } from "./components/GameplayScreen";
import { ResultsScreen } from "./components/ResultsScreen";
import type { PatternPlanetAttemptData, PatternPlanetConfig } from "./types";

export interface PatternPlanetGameProps {
  participantId: string;
  ageMonths: number;
  configOverrides?: Partial<PatternPlanetConfig>;
  onComplete?: (attempt: PatternPlanetAttemptData) => void;
  onNext?: () => void;
  standalone?: boolean;
}

/**
 * Pattern Planet — a self-contained, reusable non-verbal reasoning game.
 * Owns its own procedural question generation, state machine, and scoring;
 * the host app only needs participantId/ageMonths and the
 * onComplete/onNext callbacks to integrate it into a larger assessment.
 */
export function PatternPlanetGame({
  participantId,
  ageMonths,
  configOverrides,
  onComplete,
  onNext,
  standalone = false,
}: PatternPlanetGameProps) {
  const config = useMemo(() => mergeConfig(configOverrides), [configOverrides]);
  const [device] = useState(() => detectDeviceInfo());

  const game = usePatternPlanetGame({
    participantId,
    ageMonths,
    config,
    device,
    onComplete,
  });

  return (
    <div className="w-full h-full min-h-[640px] rounded-[2rem] overflow-hidden">
      {game.phase === "start" && (
        <StartScreen
          onStart={game.beginPractice}
          totalDurationSec={config.totalDurationSec}
          totalLevels={config.totalLevels}
          startingLives={config.startingLives}
        />
      )}

      {game.phase === "practice" && game.practiceQuestion && (
        <GameplayScreen
          mode="practice"
          question={game.practiceQuestion}
          levelNumber={1}
          totalLevels={config.totalLevels}
          lives={config.startingLives}
          maxLives={config.startingLives}
          remainingSeconds={config.totalDurationSec}
          totalDurationSec={config.totalDurationSec}
          lastAnswer={game.lastAnswer}
          onSelect={game.selectAnswer}
          onSkipPractice={game.skipPractice}
        />
      )}

      {game.phase === "playing" && game.currentQuestion && (
        <GameplayScreen
          mode="playing"
          question={game.currentQuestion}
          levelNumber={game.levelIndex + 1}
          totalLevels={config.totalLevels}
          lives={game.livesRemaining}
          maxLives={config.startingLives}
          remainingSeconds={game.remainingSeconds}
          totalDurationSec={config.totalDurationSec}
          lastAnswer={game.lastAnswer}
          onSelect={game.selectAnswer}
        />
      )}

      {game.phase === "results" && game.finalAttempt && (
        <ResultsScreen
          attempt={game.finalAttempt}
          totalLevels={config.totalLevels}
          onNext={onNext}
          onPlayAgain={game.resetForNewAttempt}
          standalone={standalone}
        />
      )}
    </div>
  );
}
