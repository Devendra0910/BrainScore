import { ChestGrid } from "./ChestGrid";
import { PrimaryButton } from "./PrimaryButton";
import { SpeakButton } from "./SpeakButton";
import { assetPath } from "../../../assetPath";
import type { SlotPoint } from "../engine/layout";
import type { LevelPhase, LevelPlan } from "../types";

const PHASE_TEXT: Record<LevelPhase, string> = {
  reveal: "Remember the diamond.",
  movement: "Follow the treasure.",
  response: "Where is the diamond?",
};

export function GameplayScreen({
  mode,
  plan,
  levelPhase,
  levelNumber,
  totalLevels,
  remainingSeconds,
  totalDurationSec,
  chestPositions,
  revealChestId,
  selectionEnabled,
  onSelect,
  practiceFeedback,
  onRetryPractice,
  onStartAssessment,
}: {
  mode: "practice" | "playing";
  plan: LevelPlan;
  levelPhase: LevelPhase;
  levelNumber: number;
  totalLevels: number;
  remainingSeconds: number;
  totalDurationSec: number;
  chestPositions: Record<string, SlotPoint>;
  revealChestId: string | null;
  selectionEnabled: boolean;
  onSelect: (slot: number) => void;
  practiceFeedback?: { correct: boolean } | null;
  onRetryPractice?: () => void;
  onStartAssessment?: () => void;
}) {
  const urgent = mode === "playing" && remainingSeconds <= 15;

  return (
    <div
      className="flex flex-col h-full px-3 sm:px-5 py-3 gap-3 bg-stone-50 rounded-[2rem] overflow-hidden"
      style={{
        backgroundImage: "url(/hiddenTreasure/background.webp)",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {mode === "practice" ? (
        <div className="flex items-center justify-center gap-3">
          <span className="font-display text-sm font-bold uppercase tracking-wide text-orange-600 bg-orange-100 rounded-full px-4 py-1">
            Practice — doesn't count
          </span>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-display font-bold text-stone-700">
            <span>
              Level {levelNumber}/{totalLevels}
            </span>
            <span className={`tabular-nums ${urgent ? "text-red-600" : "text-stone-700"}`}>
              {Math.ceil(remainingSeconds)}s
            </span>
          </div>
          <div className="flex gap-1">
            {Array.from({ length: totalLevels }, (_, i) => (
              <div
                key={i}
                className={`h-1.5 flex-1 rounded-full ${
                  i < levelNumber - 1 ? "bg-orange-500" : i === levelNumber - 1 ? "bg-orange-300" : "bg-stone-200"
                }`}
              />
            ))}
          </div>
          <div className="w-full h-1.5 rounded-full bg-stone-200 overflow-hidden">
            <div
              className={`h-full rounded-full transition-[width] duration-150 ease-linear ${urgent ? "bg-red-500" : "bg-orange-400"}`}
              style={{ width: `${Math.max(0, Math.min(100, (remainingSeconds / totalDurationSec) * 100))}%` }}
            />
          </div>
        </div>
      )}

      <div className="flex items-center justify-center gap-2">
        <span className="font-display text-base sm:text-lg font-bold text-stone-800 text-center">
          {PHASE_TEXT[levelPhase]}
        </span>
        <SpeakButton text={PHASE_TEXT[levelPhase]} />
      </div>

      <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3">
        <ChestGrid
          plan={plan}
          layout={{ rows: plan.config.rows, cols: plan.config.cols }}
          chestPositions={chestPositions}
          revealChestId={revealChestId}
          selectionEnabled={selectionEnabled}
          onSelect={onSelect}
        />

        {mode === "practice" && practiceFeedback && (
          <div className="flex flex-col items-center gap-2">
            {practiceFeedback.correct && (
              <img src={assetPath("/hiddenTreasure/practice_complete.png")} alt="" className="w-20 h-20" />
            )}
            <span
              className={`font-display text-sm font-bold ${practiceFeedback.correct ? "text-green-600" : "text-red-600"}`}
            >
              {practiceFeedback.correct ? "That's right — great tracking!" : "Not quite — watch closely next time."}
            </span>
            <div className="flex gap-3">
              <PrimaryButton variant="ghost" onClick={onRetryPractice} className="!px-6 !py-2 !text-base">
                Practice again
              </PrimaryButton>
              <PrimaryButton onClick={onStartAssessment} className="!px-6 !py-2 !text-base">
                Start for real
              </PrimaryButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
