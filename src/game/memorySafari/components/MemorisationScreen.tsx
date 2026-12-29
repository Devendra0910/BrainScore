import { AnimalCard } from "./AnimalCard";
import { SpeakButton } from "./SpeakButton";
import { ProgressBar } from "./ProgressBar";
import type { AnimalId, SubtestConfig } from "../types";

export function MemorisationScreen({
  subtestConfig,
  subtestIndex,
  targetAnimalIds,
  remainingMs,
}: {
  subtestConfig: SubtestConfig;
  subtestIndex: 0 | 1;
  targetAnimalIds: AnimalId[];
  remainingMs: number;
}) {
  const totalMs = subtestConfig.memorisationDurationSec * 1000;
  const progress = totalMs > 0 ? remainingMs / totalMs : 0;
  const secondsLeft = Math.ceil(remainingMs / 1000);
  const roundLabel = subtestIndex === 0 ? "Round 1" : "Round 2";
  const cardSize = targetAnimalIds.length > 6 ? "sm" : "md";
  // Fluid column count (not a fixed grid-cols-5) so all animals stay
  // visible on phone-width screens instead of being clipped by the game's
  // overflow-hidden container — the minmax floor matches each card size's
  // own rendered pixel width so columns never shrink the track below it.
  const gridColsClass =
    cardSize === "sm"
      ? "grid-cols-[repeat(auto-fit,minmax(64px,1fr))] sm:grid-cols-[repeat(auto-fit,minmax(80px,1fr))]"
      : "grid-cols-[repeat(auto-fit,minmax(80px,1fr))] sm:grid-cols-[repeat(auto-fit,minmax(96px,1fr))]";

  return (
    <div className="flex flex-col items-center justify-center h-full gap-6 px-4 py-6">
      <span className="font-display text-sm font-bold uppercase tracking-wide text-sun-600 bg-sun-100 rounded-full px-4 py-1">
        {roundLabel} · {subtestConfig.difficultyLabel}
      </span>

      <div className="flex items-center gap-3">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-safari-800 text-center">
          Remember these {targetAnimalIds.length} animals!
        </h2>
        <SpeakButton
          text={`Remember these ${targetAnimalIds.length} animals!`}
        />
      </div>

      <div
        className={`grid gap-3 sm:gap-6 justify-items-center justify-center w-full max-w-2xl mx-auto ${gridColsClass}`}
      >
        {targetAnimalIds.map((id) => (
          <AnimalCard key={id} animalId={id} size={cardSize} />
        ))}
      </div>

      <div className="w-full max-w-md flex flex-col items-center gap-2 mt-2">
        <span className="font-display text-xl font-bold text-safari-700 tabular-nums">
          {secondsLeft}s
        </span>
        <ProgressBar progress={progress} colorClassName="bg-safari-500" />
      </div>
    </div>
  );
}
