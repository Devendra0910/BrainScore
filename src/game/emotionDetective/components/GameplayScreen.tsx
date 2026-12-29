import { FaceImage } from "../faces/FaceImage";
import { ExpectationRealityIllustration, TwoPerspectiveIllustration } from "../scenarios/ScenarioIllustration";
import { EXPECTATION_REALITY_BY_ID, TWO_PERSPECTIVE_BY_ID } from "../scenarios/scenarioLibrary";
import { FaceCard } from "./FaceCard";
import { SpeakButton } from "./SpeakButton";
import type { GeneratedQuestion } from "../types";

export function GameplayScreen({
  mode,
  question,
  levelNumber,
  totalLevels,
  remainingSeconds,
  totalDurationSec,
  onSelectOption,
  onInstructionAudioDuration,
  onSkipPractice,
}: {
  mode: "practice" | "playing";
  question: GeneratedQuestion;
  levelNumber: number;
  totalLevels: number;
  remainingSeconds: number;
  totalDurationSec: number;
  onSelectOption: (optionIndex: number) => void;
  onInstructionAudioDuration?: (durationMs: number) => void;
  onSkipPractice?: () => void;
}) {
  const urgent = mode === "playing" && remainingSeconds <= 10;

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
        <SpeakButton text={question.instructionText} onDuration={onInstructionAudioDuration} />
      </div>

      <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3">
        {question.promptKind === "reference-face" && question.referenceFace && (
          <div className="flex flex-col items-center gap-1">
            <div className="w-24 h-24">
              <FaceImage
                characterId={question.referenceFace.characterId}
                emotion={question.referenceFace.emotion}
                intensity={question.referenceFace.intensity}
                className="w-full h-full"
              />
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-wide text-stone-400">Reference</span>
          </div>
        )}

        {question.promptKind === "scenario" && question.level === 9 && question.scenarioId && question.scenarioContext && (
          <TwoPerspectiveIllustration
            scenario={TWO_PERSPECTIVE_BY_ID[question.scenarioId]}
            leftCharacterId={question.scenarioContext.leftCharacterId!}
            rightCharacterId={question.scenarioContext.rightCharacterId!}
            targetSide={question.scenarioContext.targetSide!}
          />
        )}

        {question.promptKind === "scenario" && question.level === 10 && question.scenarioId && question.scenarioContext && (
          <ExpectationRealityIllustration
            scenario={EXPECTATION_REALITY_BY_ID[question.scenarioId]}
            characterId={question.scenarioContext.characterId!}
          />
        )}

        <div className="grid grid-cols-2 gap-3 max-w-sm w-full">
          {question.options.map((option, i) => (
            <FaceCard key={i} option={option} onClick={() => onSelectOption(i)} disabled={false} />
          ))}
        </div>
      </div>

      {mode === "practice" && onSkipPractice && (
        <div className="flex justify-center pb-1">
          <button
            type="button"
            onClick={onSkipPractice}
            className="font-display text-sm font-semibold text-stone-500 underline underline-offset-2"
          >
            Skip practice, start for real
          </button>
        </div>
      )}
    </div>
  );
}
