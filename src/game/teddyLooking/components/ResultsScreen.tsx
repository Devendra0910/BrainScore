import { PrimaryButton } from "./PrimaryButton";
import { StatCard } from "./results/StatCard";
import { LevelOutcomeChart, type LevelOutcome } from "./results/LevelOutcomeChart";
import { ResponseTimeChart } from "./results/ResponseTimeChart";
import type { CompletionStatus, TeddyLookingAttemptData } from "../types";

const COMPLETION_LABEL: Record<CompletionStatus, string> = {
  completed_all_levels: "Completed all 10 levels!",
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
  attempt: TeddyLookingAttemptData;
  totalLevels: number;
  onNext?: () => void;
  onPlayAgain: () => void;
  standalone: boolean;
}) {
  const outcomes: LevelOutcome[] = Array.from({ length: totalLevels }, (_, i) => {
    const level = i + 1;
    const q = attempt.questions.find((q) => q.level === level);
    if (!q) return "unanswered";
    if (q.wasCorrect === true) return "correct";
    if (q.wasCorrect === false) return "incorrect";
    return "unanswered";
  });

  // Only levels that were actually displayed have a response time to show —
  // levels never reached (e.g. after an early timeout) are simply omitted.
  const responseTimeData = attempt.questions
    .slice()
    .sort((a, b) => a.level - b.level)
    .map((q) => ({ level: q.level, responseTimeMs: q.responseTimeMs }));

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
        <StatCard label="Correct" value={`${attempt.correctAnswers}`} />
        <StatCard label="Incorrect" value={`${attempt.incorrectAnswers}`} />
        <StatCard label="Unanswered" value={`${attempt.unansweredQuestions}`} />
        <StatCard
          label="Accuracy"
          value={attempt.responseAccuracy !== null ? `${attempt.responseAccuracy.toFixed(0)}%` : "—"}
        />
        <StatCard label="Time taken" value={`${(attempt.totalElapsedTimeMs / 1000).toFixed(1)}s`} />
      </div>

      <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-stone-100 px-6 py-5">
        <h3 className="font-display text-base font-bold text-stone-800 mb-3 text-center">Level-by-level outcome</h3>
        <LevelOutcomeChart outcomes={outcomes} />
      </div>

      <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-stone-100 px-6 py-5">
        <h3 className="font-display text-base font-bold text-stone-800 mb-3 text-center">Response time</h3>
        <ResponseTimeChart data={responseTimeData} />
      </div>

      <p className="text-xs text-stone-500 max-w-lg text-center leading-relaxed">
        Where Is Teddy Looking? is an experimental social attention activity, not a
        clinically validated autism screening instrument. Recognising illustrated gaze
        direction does not establish spontaneous joint attention in real-world social
        interactions. This score should not be interpreted as autism probability, IQ,
        developmental age, or a clinical diagnosis.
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
