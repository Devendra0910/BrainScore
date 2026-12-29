import { PrimaryButton } from "./PrimaryButton";
import { StatCard } from "./results/StatCard";
import { LevelProgressChart } from "./results/LevelProgressChart";
import { ResponseTimeChart } from "./results/ResponseTimeChart";
import type { PatternPlanetAttemptData, TerminationReason } from "../types";

const TERMINATION_LABEL: Record<TerminationReason, string> = {
  completed_all_levels: "Completed all 10 levels!",
  out_of_lives: "Used both lives",
  timeout: "Time ran out",
  interrupted: "Session interrupted",
};

export function ResultsScreen({
  attempt,
  totalLevels,
  onNext,
  onPlayAgain,
  standalone,
}: {
  attempt: PatternPlanetAttemptData;
  totalLevels: number;
  onNext?: () => void;
  onPlayAgain: () => void;
  standalone: boolean;
}) {
  const responseTimeData = attempt.questions.map((q) => ({
    level: q.level,
    responseTimeMs: q.responseTimeMs ?? 0,
    isRetry: q.isRetry,
  }));

  return (
    <div className="flex flex-col items-center gap-8 h-full overflow-y-auto px-4 sm:px-8 py-8 bg-stone-900 rounded-[2rem]">
      <div className="text-center">
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
          Mission report
        </h2>
        <p className="font-body text-stone-400 mt-1">{TERMINATION_LABEL[attempt.terminationReason]}</p>
      </div>

      <div className="flex flex-col items-center">
        <span className="font-display text-6xl font-extrabold text-orange-500 tabular-nums">
          {attempt.finalScore.toFixed(0)}
        </span>
        <span className="text-stone-400 text-sm">out of 100</span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <StatCard label="Levels completed" value={`${attempt.levelsCompleted}/${totalLevels}`} accent />
        <StatCard label="Highest level" value={`${attempt.highestLevelReached}`} />
        <StatCard label="Correct" value={`${attempt.correctAnswers}`} />
        <StatCard label="Incorrect" value={`${attempt.incorrectAnswers}`} />
        <StatCard
          label="Accuracy"
          value={attempt.accuracyPercentage !== null ? `${attempt.accuracyPercentage.toFixed(0)}%` : "—"}
        />
        <StatCard label="Time taken" value={`${(attempt.totalElapsedTimeMs / 1000).toFixed(1)}s`} />
      </div>

      <div className="w-full max-w-md bg-stone-800 rounded-3xl shadow-sm border border-stone-700 px-6 py-5">
        <h3 className="font-display text-base font-bold text-white mb-3 text-center">
          Level progression
        </h3>
        <LevelProgressChart
          totalLevels={totalLevels}
          levelsCompleted={attempt.levelsCompleted}
          highestLevelReached={attempt.highestLevelReached}
        />
      </div>

      <div className="w-full max-w-md bg-stone-800 rounded-3xl shadow-sm border border-stone-700 px-6 py-5">
        <h3 className="font-display text-base font-bold text-white mb-3 text-center">
          Response time
        </h3>
        <ResponseTimeChart data={responseTimeData} />
      </div>

      <p className="text-xs text-stone-500 max-w-lg text-center leading-relaxed">
        Pattern Planet is an experimental non-verbal reasoning activity, not a
        clinically validated intelligence test. This score should not be
        interpreted as IQ, developmental age, autism probability, a clinical
        diagnosis, or an age-adjusted percentile.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-4 pb-2">
        {onNext && <PrimaryButton onClick={onNext}>Continue to Next Question</PrimaryButton>}
        {standalone && (
          <PrimaryButton variant="ghost" onClick={onPlayAgain}>
            Play Again
          </PrimaryButton>
        )}
      </div>
    </div>
  );
}
