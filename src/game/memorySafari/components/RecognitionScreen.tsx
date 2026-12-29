import { AnimalCard } from "./AnimalCard";
import { SpeakButton } from "./SpeakButton";
import { ProgressBar } from "./ProgressBar";
import { PrimaryButton } from "./PrimaryButton";
import type { AnimalId, SubtestConfig } from "../types";

export function RecognitionScreen({
  subtestConfig,
  subtestIndex,
  gridOrder,
  gridColumns,
  selectedIds,
  remainingMs,
  onToggle,
  onSubmit,
}: {
  subtestConfig: SubtestConfig;
  subtestIndex: 0 | 1;
  gridOrder: AnimalId[];
  gridColumns: number;
  selectedIds: AnimalId[];
  remainingMs: number;
  onToggle: (id: AnimalId) => void;
  onSubmit: () => void;
}) {
  const totalMs = subtestConfig.recognitionDurationSec * 1000;
  const progress = totalMs > 0 ? remainingMs / totalMs : 0;
  const secondsLeft = Math.ceil(remainingMs / 1000);
  const roundLabel = subtestIndex === 0 ? "Round 1" : "Round 2";
  const required = subtestConfig.numTargetAnimals;
  const canSubmit = selectedIds.length === required;
  const urgent = remainingMs <= 10_000;

  return (
    <div className="flex flex-col items-center h-full gap-4 px-3 sm:px-6 py-4 overflow-y-auto">
      <span className="font-display text-sm font-bold uppercase tracking-wide text-sun-600 bg-sun-100 rounded-full px-4 py-1">
        {roundLabel} · {subtestConfig.difficultyLabel}
      </span>

      <div className="flex items-center gap-3">
        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-safari-800 text-center">
          Find the {required} animals you saw earlier!
        </h2>
        <SpeakButton text={`Find the ${required} animals you saw earlier!`} />
      </div>

      <div className="w-full max-w-md flex items-center gap-4">
        <span
          className={`font-display font-bold tabular-nums ${urgent ? "text-sun-600" : "text-safari-700"}`}
        >
          {secondsLeft}s
        </span>
        <ProgressBar
          progress={progress}
          colorClassName={urgent ? "bg-sun-500" : "bg-safari-500"}
        />
      </div>

      <div
        className="grid gap-2 sm:gap-4 justify-center"
        style={{
          gridTemplateColumns: `repeat(${gridColumns}, minmax(0, 1fr))`,
        }}
      >
        {gridOrder.map((id) => (
          <AnimalCard
            key={id}
            animalId={id}
            size="sm"
            selectable
            selected={selectedIds.includes(id)}
            onClick={() => onToggle(id)}
          />
        ))}
      </div>

      <div className="sticky bottom-0 w-full max-w-md flex items-center justify-between gap-4 bg-safari-50/95 backdrop-blur rounded-2xl px-5 py-3 mt-2 border border-safari-200">
        <span className="font-display font-bold text-safari-800">
          {selectedIds.length}/{required} selected
        </span>
        <PrimaryButton
          variant="secondary"
          onClick={onSubmit}
          disabled={!canSubmit}
          className="px-6 py-3 text-base"
        >
          Submit
        </PrimaryButton>
      </div>
    </div>
  );
}
