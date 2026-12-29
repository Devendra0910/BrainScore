import { useMemo, useState } from "react";
import { useTeddyLookingGame } from "./useTeddyLookingGame";
import { mergeConfig } from "./config";
import { detectDeviceInfo } from "./deviceInfo";
import { StartScreen } from "./components/StartScreen";
import { GameplayScreen } from "./components/GameplayScreen";
import { ResultsScreen } from "./components/ResultsScreen";
import type { TeddyLookingAttemptData, TeddyLookingConfig } from "./types";

export interface TeddyLookingGameProps {
  participantId: string;
  ageMonths: number;
  configOverrides?: Partial<TeddyLookingConfig>;
  onComplete?: (attempt: TeddyLookingAttemptData) => void;
  onNext?: () => void;
  standalone?: boolean;
}

/**
 * Where Is Teddy Looking? — a self-contained, reusable social attention game.
 * Owns its own procedural question generation, gaze/placement math, state
 * machine, and scoring; the host app only needs participantId/ageMonths and
 * the onComplete/onNext callbacks to integrate it into a larger assessment.
 */
export function TeddyLookingGame({
  participantId,
  ageMonths,
  configOverrides,
  onComplete,
  onNext,
  standalone = false,
}: TeddyLookingGameProps) {
  const config = useMemo(() => mergeConfig(configOverrides), [configOverrides]);
  const [device] = useState(() => detectDeviceInfo());

  const game = useTeddyLookingGame({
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
        />
      )}

      {game.phase === "practice" && game.practiceQuestion && (
        <GameplayScreen
          mode="practice"
          question={game.practiceQuestion}
          levelNumber={1}
          totalLevels={config.totalLevels}
          remainingSeconds={config.totalDurationSec}
          totalDurationSec={config.totalDurationSec}
          onSelectToy={game.selectToy}
          onSkipPractice={game.skipPractice}
        />
      )}

      {game.phase === "playing" && game.currentQuestion && (
        <GameplayScreen
          mode="playing"
          question={game.currentQuestion}
          levelNumber={game.levelIndex + 1}
          totalLevels={config.totalLevels}
          remainingSeconds={game.remainingSeconds}
          totalDurationSec={config.totalDurationSec}
          onSelectToy={game.selectToy}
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
