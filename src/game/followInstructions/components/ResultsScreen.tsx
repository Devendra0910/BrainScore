import { PrimaryButton } from "./PrimaryButton";
import { StatCard } from "./results/StatCard";
import { SubdomainChart } from "./results/SubdomainChart";
import { ResponseTimeChart } from "./results/ResponseTimeChart";
import type { CompletionStatus, FollowInstructionsAttemptData } from "../types";

const COMPLETION_LABEL: Record<CompletionStatus, string> = {
  completed_all_questions: "Completed all 10 levels!",
  timeout: "Time ran out",
  interrupted: "Session interrupted",
};

function pct(v: number | null): string {
  return v !== null ? `${v.toFixed(0)}%` : "—";
}

export function ResultsScreen({
  attempt,
  totalLevels,
  onNext,
  onPlayAgain,
  standalone,
}: {
  attempt: FollowInstructionsAttemptData;
  totalLevels: number;
  onNext?: () => void;
  onPlayAgain: () => void;
  standalone: boolean;
}) {
  const responseTimeData = attempt.questions
    .slice()
    .sort((a, b) => a.level - b.level)
    .map((q) => ({ level: q.level, activeResponseTimeMs: q.activeResponseTimeMs, correctness: q.correctness }));

  const subdomainData = [
    {
      label: "Object & attribute",
      scorePercent: attempt.objectAttributeScore.scorePercent,
      attempted: attempt.objectAttributeScore.attempted,
      total: 4,
    },
    {
      label: "Relational",
      scorePercent: attempt.relationalScore.scorePercent,
      attempted: attempt.relationalScore.attempted,
      total: 2,
    },
    {
      label: "Sequential",
      scorePercent: attempt.sequentialScore.scorePercent,
      attempted: attempt.sequentialScore.attempted,
      total: 4,
    },
  ];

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
        <StatCard label="Questions attempted" value={`${attempt.questionsAttempted}/${totalLevels}`} accent />
        <StatCard label="Correct" value={`${attempt.correctQuestions}`} />
        <StatCard label="Incorrect" value={`${attempt.incorrectQuestions}`} />
        <StatCard label="Incomplete" value={`${attempt.incompleteQuestions}`} />
        <StatCard label="Unanswered" value={`${attempt.unansweredQuestions}`} />
        <StatCard label="Accuracy" value={pct(attempt.overallAccuracy)} />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <StatCard label="Active response time" value={`${(attempt.activeResponseTimeMs / 1000).toFixed(1)}s`} />
        <StatCard label="Total elapsed time" value={`${(attempt.totalElapsedTimeMs / 1000).toFixed(1)}s`} />
        <StatCard label="Sequence errors" value={`${attempt.sequenceErrorCount}`} />
        <StatCard label="Instruction replays" value={`${attempt.totalInstructionReplays}`} />
      </div>

      <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-stone-100 px-6 py-5">
        <h3 className="font-display text-base font-bold text-stone-800 mb-3 text-center">Comprehension subdomains</h3>
        <SubdomainChart data={subdomainData} />
      </div>

      <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-stone-100 px-6 py-5">
        <h3 className="font-display text-base font-bold text-stone-800 mb-3 text-center">Response time by level</h3>
        <ResponseTimeChart data={responseTimeData} />
      </div>

      <p className="text-xs text-stone-500 max-w-lg text-center leading-relaxed">
        Follow My Instructions is an experimental comprehension assessment, not a clinically
        validated receptive language test or diagnostic instrument. Performance may depend on
        language familiarity, vocabulary exposure, hearing ability, working memory, attention,
        processing speed, motor coordination, and touchscreen experience. Do not use this score
        alone to diagnose autism, ADHD, language disorders, intellectual disability, or
        developmental delay, and do not interpret it as IQ, developmental age, or an
        age-adjusted percentile.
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
