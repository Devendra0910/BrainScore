import { useMemo, useState } from "react";
import { useToyHuntGame } from "./useToyHuntGame";
import { mergeConfig } from "./config";
import { TOY_LIBRARY } from "./toyLibrary";
import { assessDeviceCapability } from "./deviceCapability";
import { StartScreen } from "./components/StartScreen";
import { GameplayScreen } from "./components/GameplayScreen";
import { ResultsScreen } from "./components/ResultsScreen";
import type { ToyHuntAttemptData, ToyHuntConfig } from "./types";

export interface ToyHuntGameProps {
  participantId: string;
  ageMonths: number;
  configOverrides?: Partial<ToyHuntConfig>;
  onComplete?: (attempt: ToyHuntAttemptData) => void;
  onNext?: () => void;
  standalone?: boolean;
}

/**
 * Toy Hunt — a self-contained, reusable visual search assessment game.
 * Owns its own state machine (useToyHuntGame) and scoring (scoring.ts); the
 * host app only needs participantId/ageMonths and the onComplete/onNext
 * callbacks to integrate it into a larger assessment.
 */
export function ToyHuntGame({
  participantId,
  ageMonths,
  configOverrides,
  onComplete,
  onNext,
  standalone = false,
}: ToyHuntGameProps) {
  const config = useMemo(() => mergeConfig(configOverrides), [configOverrides]);
  const lastLevel = config.levels[config.levels.length - 1];
  const maxGridSize = lastLevel ? Math.max(lastLevel.rows, lastLevel.cols) : 11;

  const [deviceCapability] = useState(() => assessDeviceCapability(maxGridSize));

  const game = useToyHuntGame({
    participantId,
    ageMonths,
    config,
    library: TOY_LIBRARY,
    deviceCapability,
    onComplete,
  });

  return (
    <div className="w-full h-full min-h-[640px] bg-gradient-to-b from-orange-50 to-white rounded-[2rem] overflow-hidden">
      {game.phase === "start" && (
        <StartScreen onStart={game.beginPractice} deviceCapability={deviceCapability} />
      )}

      {game.phase === "practice" && (
        <GameplayScreen
          mode="practice"
          levelDef={{ level: 0, rows: 2, cols: 2, objectsDisplayed: 4, baseCumulativeScore: 0 }}
          totalLevels={config.totalLevels}
          gridObjectIds={game.round.gridObjectIds}
          targetObjectId={game.round.targetObjectId}
          remainingSeconds={config.maxDurationSec}
          maxDurationSec={config.maxDurationSec}
          liveScore={0}
          flash={game.flash}
          onSelect={game.selectObject}
        />
      )}

      {game.phase === "playing" && (
        <GameplayScreen
          mode="playing"
          levelDef={game.currentLevelDef}
          totalLevels={config.totalLevels}
          gridObjectIds={game.round.gridObjectIds}
          targetObjectId={game.round.targetObjectId}
          remainingSeconds={game.remainingSeconds}
          maxDurationSec={config.maxDurationSec}
          liveScore={game.liveScore}
          flash={game.flash}
          onSelect={game.selectObject}
          onGridMeasured={game.setCellDimensions}
        />
      )}

      {game.phase === "results" && game.finalAttempt && (
        <ResultsScreen
          attempt={game.finalAttempt}
          onNext={onNext}
          onPlayAgain={game.resetForNewAttempt}
          standalone={standalone}
        />
      )}
    </div>
  );
}
