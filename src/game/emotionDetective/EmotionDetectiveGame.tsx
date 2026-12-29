import { useMemo, useState } from "react";
import { useEmotionDetectiveGame } from "./useEmotionDetectiveGame";
import { mergeConfig } from "./config";
import { detectDeviceInfo } from "./deviceInfo";
import { StartScreen } from "./components/StartScreen";
import { GameplayScreen } from "./components/GameplayScreen";
import { ResultsScreen } from "./components/ResultsScreen";
import type { EmotionDetectiveAttemptData, EmotionDetectiveConfig } from "./types";

export interface EmotionDetectiveGameProps {
  participantId: string;
  ageMonths: number;
  configOverrides?: Partial<EmotionDetectiveConfig>;
  onComplete?: (attempt: EmotionDetectiveAttemptData) => void;
  onNext?: () => void;
  standalone?: boolean;
}

/**
 * Emotion Detective — a self-contained, reusable emotion recognition game.
 * Owns its own procedural question generation, parametric face rendering,
 * state machine, and scoring; the host app only needs participantId/ageMonths
 * and the onComplete/onNext callbacks to integrate it into a larger assessment.
 */
export function EmotionDetectiveGame({
  participantId,
  ageMonths,
  configOverrides,
  onComplete,
  onNext,
  standalone = false,
}: EmotionDetectiveGameProps) {
  const config = useMemo(() => mergeConfig(configOverrides), [configOverrides]);
  const [device] = useState(() => detectDeviceInfo());

  const game = useEmotionDetectiveGame({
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
          onSelectOption={game.selectOption}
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
          onSelectOption={game.selectOption}
          onInstructionAudioDuration={game.recordInstructionAudioDuration}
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
