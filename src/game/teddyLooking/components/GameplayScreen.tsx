import { BearSvg } from "./BearSvg";
import { SpeakButton } from "./SpeakButton";
import { ToyToken } from "./ToyToken";
import type { GeneratedQuestion } from "../types";

export function GameplayScreen({
  mode,
  question,
  levelNumber,
  totalLevels,
  remainingSeconds,
  totalDurationSec,
  onSelectToy,
  onSkipPractice,
}: {
  mode: "practice" | "playing";
  question: GeneratedQuestion;
  levelNumber: number;
  totalLevels: number;
  remainingSeconds: number;
  totalDurationSec: number;
  onSelectToy: (toyId: string) => void;
  onSkipPractice?: () => void;
}) {
  const urgent = mode === "playing" && remainingSeconds <= 10;
  const bearSizePercent = question.bears.length > 1 ? 30 : 42;

  return (
    <div className="flex flex-col h-full px-3 sm:px-5 py-3 gap-3 bg-stone-50 rounded-[2rem]">
      {mode === "practice" ? (
        <div className="flex items-center justify-center gap-3">
          <span className="font-display text-sm font-bold uppercase tracking-wide text-orange-600 bg-orange-100 rounded-full px-4 py-1">
            Practice — doesn't count
          </span>
          {onSkipPractice && (
            <button
              type="button"
              onClick={onSkipPractice}
              className="text-xs font-semibold text-stone-500 underline underline-offset-2"
            >
              Skip
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-display font-bold text-stone-700">
            <span>
              Level {levelNumber}/{totalLevels}
            </span>
            <span className={`tabular-nums ${urgent ? "text-red-600" : "text-stone-700"}`}>
              {Math.ceil(remainingSeconds)}s
            </span>
          </div>
          <div className="flex gap-1">
            {Array.from({ length: totalLevels }, (_, i) => (
              <div
                key={i}
                className={`h-1.5 flex-1 rounded-full ${
                  i < levelNumber - 1 ? "bg-orange-500" : i === levelNumber - 1 ? "bg-orange-300" : "bg-stone-200"
                }`}
              />
            ))}
          </div>
          <div className="w-full h-1.5 rounded-full bg-stone-200 overflow-hidden">
            <div
              className={`h-full rounded-full transition-[width] duration-150 ease-linear ${urgent ? "bg-red-500" : "bg-orange-400"}`}
              style={{
                width: `${Math.max(0, Math.min(100, (remainingSeconds / totalDurationSec) * 100))}%`,
              }}
            />
          </div>
        </div>
      )}

      <div className="flex items-center justify-center gap-2">
        <span className="font-display text-base sm:text-lg font-bold text-stone-800 text-center">
          {question.instructionText}
        </span>
        <SpeakButton text={question.instructionText} />
      </div>

      <div className="relative flex-1 min-h-0 mx-auto aspect-square w-full max-w-md">
        {question.toys.map((toy) => (
          <ToyToken key={toy.toyId} toy={toy} onClick={() => onSelectToy(toy.toyId)} disabled={false} />
        ))}
        {question.bears.map((bear) => (
          <div
            key={bear.characterId}
            className="absolute"
            style={{
              left: `${(bear.x / 1000) * 100}%`,
              top: `${(bear.y / 1000) * 100}%`,
              width: `${bearSizePercent * bear.size}%`,
              height: `${bearSizePercent * bear.size}%`,
              transform: "translate(-50%, -50%)",
            }}
          >
            <BearSvg
              characterId={bear.characterId}
              headYaw={bear.headYaw}
              headPitch={bear.headPitch}
              pupilDirectionDeg={bear.pupilDirectionDeg}
              pupilDisplacement={bear.pupilDisplacement}
              armPointingDeg={bear.armPointingDeg}
              bowTieColor={bear.bowTieColor}
              highlighted={bear.characterId === question.specifiedCharacterId}
              className="w-full h-full"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
