import { useMemo, useState } from "react";
import { useHiddenTreasureGame } from "./useHiddenTreasureGame";
import { mergeConfig } from "./config";
import { detectDeviceInfo } from "./deviceInfo";
import { StartScreen } from "./components/StartScreen";
import { GameplayScreen } from "./components/GameplayScreen";
import { ResultsScreen } from "./components/ResultsScreen";
import type { HiddenTreasureAttemptData, HiddenTreasureConfig } from "./types";

export interface HiddenTreasureGameProps {
  participantId: string;
  ageMonths: number;
  configOverrides?: Partial<HiddenTreasureConfig>;
  onComplete?: (attempt: HiddenTreasureAttemptData) => void;
  onNext?: () => void;
  standalone?: boolean;
}

/**
 * Hidden Treasure — a self-contained, reusable spatial cognition game. Owns
 * its own deterministic permutation engine, curved swap animation, timing,
 * and scoring; the host app only needs participantId/ageMonths and the
 * onComplete/onNext callbacks to integrate it into a larger assessment.
 */
export function HiddenTreasureGame({
  participantId,
  ageMonths,
  configOverrides,
  onComplete,
  onNext,
  standalone = false,
}: HiddenTreasureGameProps) {
  const config = useMemo(() => mergeConfig(configOverrides), [configOverrides]);
  const [device] = useState(() => detectDeviceInfo());

  const game = useHiddenTreasureGame({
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
          maxScore={config.maxScore}
        />
      )}

      {game.phase === "practice" && game.currentPlan && (
        <GameplayScreen
          mode="practice"
          plan={game.currentPlan}
          levelPhase={game.levelPhase}
          levelNumber={1}
          totalLevels={1}
          remainingSeconds={0}
          totalDurationSec={config.totalDurationSec}
          chestPositions={game.chestPositions}
          revealChestId={game.revealChestId}
          selectionEnabled={game.selectionEnabled}
          onSelect={game.selectChest}
          practiceFeedback={game.practiceFeedback}
          onRetryPractice={game.retryPractice}
          onStartAssessment={game.skipPractice}
        />
      )}

      {game.phase === "playing" && game.currentPlan && (
        <GameplayScreen
          mode="playing"
          plan={game.currentPlan}
          levelPhase={game.levelPhase}
          levelNumber={game.levelIndex + 1}
          totalLevels={game.totalLevels}
          remainingSeconds={game.remainingSeconds}
          totalDurationSec={config.totalDurationSec}
          chestPositions={game.chestPositions}
          revealChestId={game.revealChestId}
          selectionEnabled={game.selectionEnabled}
          onSelect={game.selectChest}
        />
      )}

      {game.phase === "results" && game.finalAttempt && (
        <ResultsScreen
          attempt={game.finalAttempt}
          totalLevels={config.totalLevels}
          averageCorrectResponseTimeMs={game.averageCorrectResponseTimeMs}
          onNext={onNext}
          onPlayAgain={game.resetForNewAttempt}
          standalone={standalone}
        />
      )}
    </div>
  );
}
