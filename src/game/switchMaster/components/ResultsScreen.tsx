import { PrimaryButton } from "./PrimaryButton";
import { StatCard } from "./results/StatCard";
import { RuleAccuracyChart } from "./results/RuleAccuracyChart";
import { ResponseTimeChart } from "./results/ResponseTimeChart";
import type { CompletionStatus, SwitchMasterAttemptData } from "../types";

const COMPLETION_LABEL: Record<CompletionStatus, string> = {
  completed_all_questions: "Completed all 20 questions!",
  timeout: "Time ran out",
  interrupted: "Session interrupted",
};

function pct(v: number | null): string {
  return v !== null ? `${v.toFixed(0)}%` : "—";
}

function ms(v: number | null): string {
  return v !== null ? `${Math.round(v)}ms` : "—";
}

export function ResultsScreen({
  attempt,
  totalQuestions,
  onNext,
  onPlayAgain,
  standalone,
}: {
  attempt: SwitchMasterAttemptData;
  totalQuestions: number;
  onNext?: () => void;
  onPlayAgain: () => void;
  standalone: boolean;
}) {
  const responseTimeData = attempt.questions
    .slice()
    .sort((a, b) => a.questionNumber - b.questionNumber)
    .map((q) => ({
      questionNumber: q.questionNumber,
      responseTimeMs: q.responseTimeMs,
      wasCorrect: q.wasCorrect,
      isSwitchTrial: q.isSwitchTrial,
      isMaintenanceTrial: q.isMaintenanceTrial,
    }));

  return (
    <div className="flex flex-col items-center gap-8 h-full overflow-y-auto px-4 sm:px-8 py-8 bg-stone-50 rounded-[2rem]">
      <div className="text-center">
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-stone-800">Mission report</h2>
        <p className="font-body text-stone-500 mt-1">{COMPLETION_LABEL[attempt.completionStatus]}</p>
      </div>

      <div className="flex flex-col items-center">
        <span className="font-display text-6xl font-extrabold text-orange-600 tabular-nums">
          {attempt.finalScore.toFixed(0)}
        </span>
        <span className="text-stone-500 text-sm">out of 100</span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <StatCard label="Questions attempted" value={`${attempt.questionsAttempted}/${totalQuestions}`} accent />
        <StatCard label="Correct" value={`${attempt.correctAnswers}`} />
        <StatCard label="Incorrect" value={`${attempt.incorrectAnswers}`} />
        <StatCard label="Unanswered" value={`${attempt.unansweredQuestions}`} />
        <StatCard label="Overall accuracy" value={pct(attempt.overallAccuracy)} />
        <StatCard label="Time taken" value={`${(attempt.totalElapsedTimeMs / 1000).toFixed(1)}s`} />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <StatCard label="Switch accuracy" value={pct(attempt.switchAccuracy)} />
        <StatCard label="Maintenance accuracy" value={pct(attempt.maintenanceAccuracy)} />
        <StatCard label="Conflict-switch accuracy" value={pct(attempt.conflictSwitchAccuracy)} />
        <StatCard label="Switch cost" value={ms(attempt.estimatedSwitchCostMs)} />
        <StatCard
          label="Previous-rule errors"
          value={`${attempt.previousRuleErrorCount}/${attempt.attemptedConflictSwitchTrials}`}
        />
      </div>

      <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-stone-100 px-6 py-5">
        <h3 className="font-display text-base font-bold text-stone-800 mb-3 text-center">Accuracy by sorting rule</h3>
        <RuleAccuracyChart data={attempt.ruleAccuracy} />
      </div>

      <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-stone-100 px-6 py-5">
        <h3 className="font-display text-base font-bold text-stone-800 mb-3 text-center">Response time</h3>
        <ResponseTimeChart data={responseTimeData} />
      </div>

      <p className="text-xs text-stone-500 max-w-lg text-center leading-relaxed">
        Switch Master is an experimental cognitive flexibility game inspired by the Dimensional
        Change Card Sort task, not a clinically validated measure of executive function, ADHD,
        autism, or intelligence. Performance may also depend on instruction comprehension, visual
        discrimination, processing speed, working memory, and familiarity with touchscreens. The
        estimated switch cost is exploratory: this progressive sequence confounds switching with
        trial order and rule frequency. These results should not be interpreted as a clinical
        diagnosis, developmental age, or age-adjusted percentile.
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
