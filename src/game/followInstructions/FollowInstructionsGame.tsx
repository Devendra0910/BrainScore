import { useMemo, useState } from "react";
import { useFollowInstructionsGame } from "./useFollowInstructionsGame";
import { mergeConfig } from "./config";
import { detectDeviceInfo } from "./deviceInfo";
import { StartScreen } from "./components/StartScreen";
import { GameplayScreen } from "./components/GameplayScreen";
import { ResultsScreen } from "./components/ResultsScreen";
import type { FollowInstructionsAttemptData, FollowInstructionsConfig } from "./types";

export interface FollowInstructionsGameProps {
  participantId: string;
  ageMonths: number;
  configOverrides?: Partial<FollowInstructionsConfig>;
  onComplete?: (attempt: FollowInstructionsAttemptData) => void;
  onNext?: () => void;
  standalone?: boolean;
}

/**
 * Follow My Instructions — a self-contained, reusable comprehension game.
 * Owns its own procedural question generation (reusing Q1/Q2's animal and
 * toy asset libraries), audio-gated multi-step selection, timing, and
 * scoring; the host app only needs participantId/ageMonths and the
 * onComplete/onNext callbacks to integrate it into a larger assessment.
 */
export function FollowInstructionsGame({
  participantId,
  ageMonths,
  configOverrides,
  onComplete,
  onNext,
  standalone = false,
}: FollowInstructionsGameProps) {
  const config = useMemo(() => mergeConfig(configOverrides), [configOverrides]);
  const [device] = useState(() => detectDeviceInfo());

  const game = useFollowInstructionsGame({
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
          activeResponseTimeBudgetSec={config.activeResponseTimeBudgetSec}
          totalLevels={config.totalLevels}
          maxScore={config.maxScore}
          language={game.language}
          onLanguageChange={game.setLanguage}
        />
      )}

      {game.phase === "practice" && game.practiceQuestion && (
        <GameplayScreen
          mode="practice"
          question={game.practiceQuestion}
          questionNumber={game.practiceStepIndex + 1}
          totalQuestions={game.totalPracticeSteps}
          activeRemainingSeconds={config.activeResponseTimeBudgetSec}
          budgetSec={config.activeResponseTimeBudgetSec}
          language={game.language}
          selections={game.practiceSelections}
          selectionEnabled={game.practiceSelectionEnabled}
          replayCount={0}
          maxReplaysPerQuestion={0}
          onSelect={game.selectObject}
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
          totalQuestions={config.totalLevels}
          activeRemainingSeconds={game.activeRemainingSeconds}
          budgetSec={config.activeResponseTimeBudgetSec}
          language={game.language}
          selections={game.currentSelections}
          selectionEnabled={game.selectionEnabled}
          replayCount={game.replayCount}
          maxReplaysPerQuestion={game.maxReplaysPerQuestion}
          onSelect={game.selectObject}
          onReplay={game.replayInstruction}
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
