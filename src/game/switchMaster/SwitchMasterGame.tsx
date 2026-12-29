import { useMemo, useState } from "react";
import { useSwitchMasterGame } from "./useSwitchMasterGame";
import { mergeConfig } from "./config";
import { detectDeviceInfo } from "./deviceInfo";
import { StartScreen } from "./components/StartScreen";
import { GameplayScreen } from "./components/GameplayScreen";
import { ResultsScreen } from "./components/ResultsScreen";
import type { SwitchMasterAttemptData, SwitchMasterConfig } from "./types";

export interface SwitchMasterGameProps {
  participantId: string;
  ageMonths: number;
  configOverrides?: Partial<SwitchMasterConfig>;
  onComplete?: (attempt: SwitchMasterAttemptData) => void;
  onNext?: () => void;
  standalone?: boolean;
}

/**
 * Switch Master — a self-contained, reusable cognitive flexibility game.
 * Owns its own procedural question generation, vector object rendering,
 * state machine, and scoring; the host app only needs participantId/ageMonths
 * and the onComplete/onNext callbacks to integrate it into a larger assessment.
 */
export function SwitchMasterGame({
  participantId,
  ageMonths,
  configOverrides,
  onComplete,
  onNext,
  standalone = false,
}: SwitchMasterGameProps) {
  const config = useMemo(() => mergeConfig(configOverrides), [configOverrides]);
  const [device] = useState(() => detectDeviceInfo());

  const game = useSwitchMasterGame({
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
          totalQuestions={config.totalQuestions}
          maxScore={config.maxScore}
          colorblindMode={config.colorblindMode}
        />
      )}

      {game.phase === "practice" && game.practiceQuestion && (
        <GameplayScreen
          mode="practice"
          question={game.practiceQuestion}
          questionNumber={game.practiceStepIndex + 1}
          totalQuestions={game.totalPracticeSteps}
          remainingSeconds={config.totalDurationSec}
          totalDurationSec={config.totalDurationSec}
          colorblindMode={config.colorblindMode}
          onSelectOption={game.selectOption}
          onSkipPractice={game.skipPractice}
          practiceFeedback={game.practiceFeedback}
          onContinuePractice={game.continuePractice}
        />
      )}

      {game.phase === "playing" && game.currentQuestion && (
        <GameplayScreen
          mode="playing"
          question={game.currentQuestion}
          questionNumber={game.questionIndex + 1}
          totalQuestions={config.totalQuestions}
          remainingSeconds={game.remainingSeconds}
          totalDurationSec={config.totalDurationSec}
          colorblindMode={config.colorblindMode}
          onSelectOption={game.selectOption}
          onInstructionAudioDuration={game.recordInstructionAudioDuration}
        />
      )}

      {game.phase === "results" && game.finalAttempt && (
        <ResultsScreen
          attempt={game.finalAttempt}
          totalQuestions={config.totalQuestions}
          onNext={onNext}
          onPlayAgain={game.resetForNewAttempt}
          standalone={standalone}
        />
      )}
    </div>
  );
}
