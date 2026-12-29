import { computeLayoutSubscores } from "../scoring";
import { assetPath } from "../../../assetPath";
import { PrimaryButton } from "./PrimaryButton";
import { StatCard } from "./results/StatCard";
import { LevelTable } from "./results/LevelTable";
import { ResponseTimeChart } from "./results/ResponseTimeChart";
import type { CompletionStatus, HiddenTreasureAttemptData } from "../types";

const COMPLETION_LABEL: Record<CompletionStatus, string> = {
  completed_all_levels: "Completed all 10 levels!",
  timeout: "Time ran out",
  interrupted: "Session interrupted",
};

function pct(v: number | null): string {
  return v !== null ? `${v.toFixed(0)}%` : "—";
}

export function ResultsScreen({
  attempt,
  totalLevels,
  averageCorrectResponseTimeMs,
  onNext,
  onPlayAgain,
  standalone,
}: {
  attempt: HiddenTreasureAttemptData;
  totalLevels: number;
  averageCorrectResponseTimeMs: number | null;
  onNext?: () => void;
  onPlayAgain: () => void;
  standalone: boolean;
}) {
  const subscores = computeLayoutSubscores(attempt.levels);
  const responseTimeData = attempt.levels
    .slice()
    .sort((a, b) => a.level - b.level)
    .map((l) => ({ level: l.level, responseLatencyMs: l.responseLatencyMs, correctness: l.correctness }));

  return (
    <div
      className="flex flex-col items-center gap-8 h-full overflow-y-auto px-4 sm:px-8 py-8 bg-stone-50 rounded-[2rem]"
      style={{ backgroundImage: "url(/hiddenTreasure/background.webp)", backgroundSize: "cover", backgroundPosition: "center" }}
    >
      <div className="text-center">
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-stone-800">Mission report</h2>
        <p className="font-body text-stone-500 mt-1">{COMPLETION_LABEL[attempt.completionStatus]}</p>
      </div>

      <img src={assetPath("/hiddenTreasure/assessment_complete.png")} alt="" className="w-32 h-32 sm:w-36 sm:h-36" />

      <div className="flex flex-col items-center">
        <span className="font-display text-6xl font-extrabold text-orange-600 tabular-nums">
          {attempt.finalScore.toFixed(0)}
        </span>
        <span className="text-stone-500 text-sm">out of 100</span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <StatCard label="Levels attempted" value={`${attempt.levelsAttempted}/${totalLevels}`} accent />
        <StatCard label="Correct" value={`${attempt.correctAnswers}`} />
        <StatCard label="Incorrect" value={`${attempt.incorrectAnswers}`} />
        <StatCard label="Unanswered" value={`${attempt.unansweredLevels}`} />
        <StatCard label="Time taken" value={`${(attempt.totalElapsedTimeMs / 1000).toFixed(1)}s`} />
        <StatCard
          label="Avg. correct response"
          value={averageCorrectResponseTimeMs !== null ? `${(averageCorrectResponseTimeMs / 1000).toFixed(1)}s` : "—"}
        />
      </div>

      <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-stone-100 px-6 py-5">
        <h3 className="font-display text-base font-bold text-stone-800 mb-3 text-center">
          Horizontal vs. 2D layouts <span className="font-normal text-stone-400">(exploratory)</span>
        </h3>
        <div className="flex justify-center gap-6 text-sm">
          <div className="text-center">
            <div className="font-display text-2xl font-extrabold text-stone-800">{pct(subscores.horizontal.accuracy)}</div>
            <div className="text-stone-500">Horizontal ({subscores.horizontal.correct}/{subscores.horizontal.attempted})</div>
          </div>
          <div className="text-center">
            <div className="font-display text-2xl font-extrabold text-stone-800">{pct(subscores.twoDimensional.accuracy)}</div>
            <div className="text-stone-500">2D grid ({subscores.twoDimensional.correct}/{subscores.twoDimensional.attempted})</div>
          </div>
        </div>
      </div>

      <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-stone-100 px-6 py-5">
        <h3 className="font-display text-base font-bold text-stone-800 mb-3 text-center">Level-wise performance</h3>
        <LevelTable levels={attempt.levels} />
      </div>

      <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-stone-100 px-6 py-5">
        <h3 className="font-display text-base font-bold text-stone-800 mb-3 text-center">Response time</h3>
        <ResponseTimeChart data={responseTimeData} />
      </div>

      <p className="text-xs text-stone-500 max-w-lg text-center leading-relaxed">
        Hidden Treasure is an experimental spatial cognition game, not a clinically validated
        measure of IQ, spatial intelligence, autism, or ADHD. Performance may depend on attention,
        working memory, visual acuity, device performance, task comprehension, and prior gaming
        experience. The horizontal vs. 2D layout split is exploratory and not an independently
        validated subscale. These results should not be interpreted as a clinical diagnosis,
        developmental age, or age-adjusted percentile.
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
