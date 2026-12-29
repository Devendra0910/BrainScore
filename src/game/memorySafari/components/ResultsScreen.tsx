import { AnimalCard } from "./AnimalCard";
import { PrimaryButton } from "./PrimaryButton";
import { ScoreGauge } from "./results/ScoreGauge";
import { ScoreBarChart } from "./results/ScoreBarChart";
import { AccuracyLineChart } from "./results/AccuracyLineChart";
import { CognitiveRadar } from "./results/CognitiveRadar";
import { StatCard } from "./results/StatCard";
import type { MemorySafariAttemptData, SubtestAttemptData } from "../types";

function SubtestReview({
  title,
  data,
}: {
  title: string;
  data: SubtestAttemptData;
}) {
  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <h3 className="font-display text-xl font-extrabold text-safari-800">
        {title}
      </h3>

      <div className="flex flex-wrap justify-center gap-3">
        <StatCard
          label="Correct"
          value={`${data.correctAnimalIds.length}/${data.numTargetAnimals}`}
          accent
        />
        <StatCard
          label="Incorrect picks"
          value={`${data.incorrectAnimalIds.length}`}
        />
        <StatCard
          label="Recognition time"
          value={`${(data.recognitionTimeMs / 1000).toFixed(1)}s`}
        />
      </div>

      <div className="flex flex-wrap justify-center gap-3 max-w-xl">
        {data.targetAnimalIds.map((id) => (
          <AnimalCard
            key={id}
            animalId={id}
            size="sm"
            showLabel
            highlight={
              data.correctAnimalIds.includes(id) ? "correct" : "missed"
            }
          />
        ))}
      </div>
      <div className="flex items-center gap-4 text-xs text-safari-700">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-full bg-safari-500 inline-block" />
          Spotted
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-full border-2 border-sun-400 inline-block" />
          Missed
        </span>
      </div>
    </div>
  );
}

export function ResultsScreen({
  attempt,
  q1WeightPct,
  q2WeightPct,
  onNext,
  onPlayAgain,
  standalone,
}: {
  attempt: MemorySafariAttemptData;
  q1WeightPct: number;
  q2WeightPct: number;
  onNext?: () => void;
  onPlayAgain: () => void;
  standalone: boolean;
}) {
  const q1 =
    attempt.subtests.find((s) => s.subtestId === "q1_1") ?? attempt.subtests[0];
  const q2 =
    attempt.subtests.find((s) => s.subtestId === "q1_2") ?? attempt.subtests[1];

  return (
    <div className="flex flex-col items-center gap-10 h-full overflow-y-auto px-4 sm:px-8 py-8">
      <div className="text-center">
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-safari-800">
          What a safari adventure!
        </h2>
        <p className="font-body text-safari-700 mt-1">
          Here's how the whole Memory Safari went.
        </p>
      </div>

      <ScoreGauge
        score={attempt.finalMemoryBrainScore ?? 0}
        q1WeightPct={q1WeightPct}
        q2WeightPct={q2WeightPct}
      />

      <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-safari-100 px-6 py-6">
        <h3 className="font-display text-lg font-bold text-safari-800 mb-1 text-center">
          Score by round
        </h3>
        <p className="text-xs text-safari-600 text-center mb-4">
          Each round is scored out of 100, then combined into the Memory
          BrainScore above.
        </p>
        <ScoreBarChart
          q1Score={q1.finalScore}
          q2Score={q2.finalScore}
          q1WeightPct={q1WeightPct}
          q2WeightPct={q2WeightPct}
        />
      </div>

      <div className="w-full max-w-2xl">
        <h3 className="font-display text-base font-bold text-safari-700 text-center mb-4">
          A closer look
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl shadow-sm border border-safari-100 px-4 py-6 flex justify-center">
            <AccuracyLineChart
              q1Accuracy={q1.accuracyPercentage}
              q2Accuracy={q2.accuracyPercentage}
            />
          </div>
          <div className="bg-white rounded-3xl shadow-sm border border-safari-100 px-4 py-6 flex justify-center">
            <CognitiveRadar memoryScore={attempt.finalMemoryBrainScore ?? 0} />
          </div>
        </div>
      </div>

      <div className="w-full max-w-2xl flex flex-col gap-10">
        <SubtestReview title="Round 1 — Basic (5 animals)" data={q1} />
        <SubtestReview title="Round 2 — Advanced (10 animals)" data={q2} />
      </div>

      <p className="text-xs text-safari-500 max-w-lg text-center leading-relaxed">
        Memory Safari is an experimental visual recognition memory activity,
        not a clinically validated diagnostic test. These scores should not
        be interpreted as IQ, developmental age, a clinical diagnosis, autism
        risk, or a population percentile.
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
