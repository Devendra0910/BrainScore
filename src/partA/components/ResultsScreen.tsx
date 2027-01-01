import { PrimaryButton } from "./PrimaryButton";
import { DomainBarChart } from "./results/DomainBarChart";
import type { ParentQuestionnaireAttemptData } from "../types";

export function ResultsScreen({
  attempt,
  onNext,
  onPlayAgain,
  standalone,
}: {
  attempt: ParentQuestionnaireAttemptData;
  onNext?: () => void;
  onPlayAgain: () => void;
  standalone: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-6 h-full overflow-y-auto px-4 sm:px-8 py-8 bg-gradient-to-b from-blue-50 to-white rounded-[2rem]">
      <div className="text-center">
        <span className="font-display text-xs font-bold uppercase tracking-widest text-blue-600">
          Part A complete
        </span>
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-stone-800 mt-1">
          Behavioural &amp; Developmental Profile
        </h2>
        <p className="font-body text-stone-600 mt-1 max-w-md">
          This reflects what you, as a parent or caregiver, observe day to day.
        </p>
      </div>

      <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-blue-100 px-6 py-5">
        <DomainBarChart
          data={attempt.domainScores.map((d) => ({
            label: d.label,
            score: d.score,
            maxScore: d.maxScore,
          }))}
        />
      </div>

      <p className="text-xs text-stone-500 max-w-lg text-center leading-relaxed">
        This is a sample, experimental questionnaire — not a clinically
        validated instrument. Scores here are kept separate from your
        child's Part B game results on purpose: combining them into one
        clinical score would require professional validation first.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-4 pb-2">
        {onNext && (
          <PrimaryButton onClick={onNext}>Continue to Part B</PrimaryButton>
        )}
        {standalone && (
          <PrimaryButton variant="ghost" onClick={onPlayAgain}>
            Retake Questionnaire
          </PrimaryButton>
        )}
      </div>
    </div>
  );
}
