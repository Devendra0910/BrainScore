import { useMemo } from "react";
import { useMemorySafariGame } from "./useMemorySafariGame";
import { DEFAULT_MEMORY_SAFARI_CONFIG, mergeConfig } from "./config";
import { IntroductionScreen } from "./components/IntroductionScreen";
import { MemorisationScreen } from "./components/MemorisationScreen";
import { RecognitionScreen } from "./components/RecognitionScreen";
import { InterstitialScreen } from "./components/InterstitialScreen";
import { ResultsScreen } from "./components/ResultsScreen";
import type { MemorySafariAttemptData, MemorySafariConfig } from "./types";

export interface MemorySafariGameProps {
  /** Identifier of the child taking the assessment. */
  childId: string;
  /** Child's age in months, stored with the attempt for future calibration. */
  childAgeMonths: number;
  /** Partial overrides merged onto DEFAULT_MEMORY_SAFARI_CONFIG. */
  configOverrides?: Partial<MemorySafariConfig>;
  /** Called once both subtests are complete, with the full data capture record. */
  onComplete?: (attempt: MemorySafariAttemptData) => void;
  /** Called when the child taps "Continue to Next Question" — wired by the host app. */
  onNext?: () => void;
  /**
   * Standalone/demo mode: shows a "Play Again" button on the results screen.
   * Set to false when embedded inside the larger BrainScore assessment flow.
   */
  standalone?: boolean;
}

/**
 * Memory Safari — a self-contained, reusable visual recognition memory
 * assessment game. Owns its own state machine (useMemorySafariGame) and
 * scoring (scoring.ts); the host app only needs childId/childAgeMonths and
 * the onComplete/onNext callbacks to integrate it into a larger assessment.
 */
export function MemorySafariGame({
  childId,
  childAgeMonths,
  configOverrides,
  onComplete,
  onNext,
  standalone = false,
}: MemorySafariGameProps) {
  const config = useMemo(
    () => mergeConfig(configOverrides) ?? DEFAULT_MEMORY_SAFARI_CONFIG,
    [configOverrides],
  );

  const game = useMemorySafariGame({ childId, childAgeMonths, config, onComplete });

  return (
    <div className="w-full h-full min-h-[640px] bg-gradient-to-b from-safari-50 to-safari-100 rounded-[2rem] overflow-hidden">
      {game.phase === "introduction" && (
        <IntroductionScreen onStart={game.beginAssessment} />
      )}

      {game.phase === "memorisation" && (
        <MemorisationScreen
          subtestConfig={game.subtestConfig}
          subtestIndex={game.subtestIndex}
          targetAnimalIds={game.targetAnimalIds}
          remainingMs={game.memorisationRemainingMs}
        />
      )}

      {game.phase === "recognition" && (
        <RecognitionScreen
          subtestConfig={game.subtestConfig}
          subtestIndex={game.subtestIndex}
          gridOrder={game.recognitionGridOrder}
          gridColumns={config.gridColumns}
          selectedIds={game.selectedIds}
          remainingMs={game.recognitionRemainingMs}
          onToggle={game.toggleSelect}
          onSubmit={game.submitManually}
        />
      )}

      {game.phase === "interstitial" && (
        <InterstitialScreen onContinue={game.continueAfterInterstitial} />
      )}

      {game.phase === "results" && game.finalAttempt && (
        <ResultsScreen
          attempt={game.finalAttempt}
          q1WeightPct={config.subtests[0].weight * 100}
          q2WeightPct={config.subtests[1].weight * 100}
          onNext={onNext}
          onPlayAgain={game.resetForNewAttempt}
          standalone={standalone}
        />
      )}
    </div>
  );
}
