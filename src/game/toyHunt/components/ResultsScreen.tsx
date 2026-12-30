import { PrimaryButton } from "./PrimaryButton";
import { StatCard } from "./results/StatCard";
import { SearchTimeChart } from "./results/SearchTimeChart";
import type { ToyHuntAttemptData } from "../types";

export function ResultsScreen({
  attempt,
  onNext,
  onPlayAgain,
  standalone,
}: {
  attempt: ToyHuntAttemptData;
  onNext?: () => void;
  onPlayAgain: () => void;
  standalone: boolean;
}) {
  const highestGridLevel = attempt.levels
    .filter((l) => l.completed)
    .reduce<{ rows: number; cols: number } | null>((max, l) => {
      if (!max || l.rows * l.cols > max.rows * max.cols) return { rows: l.rows, cols: l.cols };
      return max;
    }, null);

  const chartData = attempt.levels.map((l) => ({
    level: l.levelNumber,
    rows: l.rows,
    cols: l.cols,
    seconds: l.completed ? (l.totalLevelCompletionTimeMs ?? 0) / 1000 : null,
  }));

  return (
    <div className="flex flex-col items-center gap-8 h-full overflow-y-auto px-4 sm:px-8 py-8">
      <div className="text-center">
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-stone-800">
          Hunt complete!
        </h2>
        <p className="font-body text-stone-600 mt-1">
          {attempt.completionStatus === "completed"
            ? "You found every toy before time ran out."
            : "Here's how far the hunt got."}
        </p>
      </div>

      <div className="flex flex-col items-center">
        <span className="font-display text-6xl font-extrabold text-orange-600 tabular-nums">
          {attempt.finalScore.toFixed(2)}
        </span>
        <span className="text-stone-500 text-sm">out of 100</span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <StatCard label="Levels completed" value={`${attempt.levelsCompleted}/10`} accent />
        <StatCard label="Highest grid" value={highestGridLevel ? `${highestGridLevel.rows}×${highestGridLevel.cols}` : "—"} />
        <StatCard label="Incorrect picks" value={`${attempt.totalIncorrectSelections}`} />
        <StatCard label="Time used" value={`${attempt.actualElapsedTimeSec.toFixed(1)}s`} />
      </div>

      <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-stone-100 px-6 py-5">
        <h3 className="font-display text-base font-bold text-stone-800 mb-3 text-center">
          How the score was calculated
        </h3>
        <div className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between">
            <span className="text-stone-600">Base score (10 × levels)</span>
            <span className="font-bold text-stone-800 tabular-nums">
              {attempt.baseScore.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-600">Effective time consumed</span>
            <span className="font-bold text-stone-800 tabular-nums">
              {attempt.effectiveElapsedTimeSec.toFixed(2)}s
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-600">Time-based deduction</span>
            <span className="font-bold text-red-600 tabular-nums">
              −{attempt.totalTimePenalty.toFixed(2)}
            </span>
          </div>
          <div className="h-px bg-stone-200 my-1" />
          <div className="flex justify-between">
            <span className="font-display font-bold text-stone-800">Final score</span>
            <span className="font-display font-bold text-orange-600 tabular-nums">
              {attempt.finalScore.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-stone-100 px-6 py-5">
        <h3 className="font-display text-base font-bold text-stone-800 mb-3 text-center">
          Search time by level
        </h3>
        <SearchTimeChart data={chartData} />
      </div>

      <p className="text-xs text-stone-500 max-w-lg text-center leading-relaxed">
        Toy Hunt is an experimental visual attention activity, not a
        clinically validated diagnostic instrument. This score should not be
        interpreted as IQ, developmental age, an autism risk score, or a
        clinical diagnosis.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-4 pb-2">
        {onNext && (
          <PrimaryButton onClick={onNext}>Continue to Next Question</PrimaryButton>
        )}
        {standalone && (
          <PrimaryButton variant="ghost" onClick={onPlayAgain}>
            Play Again
          </PrimaryButton>
        )}
      </div>
    </div>
  );
}
