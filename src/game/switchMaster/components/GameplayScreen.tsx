import { ObjectCard } from "./ObjectCard";
import { ObjectShape } from "./ObjectShape";
import { RuleIndicator } from "./RuleIndicator";
import { SpeakButton } from "./SpeakButton";
import { PrimaryButton } from "./PrimaryButton";
import type { PracticeFeedback } from "../useSwitchMasterGame";
import type { GeneratedQuestion } from "../types";

export function GameplayScreen({
  mode,
  question,
  questionNumber,
  totalQuestions,
  remainingSeconds,
  totalDurationSec,
  colorblindMode,
  onSelectOption,
  onInstructionAudioDuration,
  onSkipPractice,
  practiceFeedback,
  onContinuePractice,
}: {
  mode: "practice" | "playing";
  question: GeneratedQuestion;
  questionNumber: number;
  totalQuestions: number;
  remainingSeconds: number;
  totalDurationSec: number;
  colorblindMode: boolean;
  onSelectOption: (optionIndex: number) => void;
  onInstructionAudioDuration?: (durationMs: number) => void;
  onSkipPractice?: () => void;
  practiceFeedback?: PracticeFeedback | null;
  onContinuePractice?: () => void;
}) {
  const urgent = mode === "playing" && remainingSeconds <= 10;
  const ruleJustChanged = question.trialType === "switch";
  const answersLocked = mode === "practice" && practiceFeedback !== null;

  return (
    <div className="flex flex-col h-full px-3 sm:px-5 py-3 gap-3 bg-stone-50 rounded-[2rem]">
      {mode === "practice" ? (
        <div className="flex items-center justify-center gap-3">
          <span className="font-display text-sm font-bold uppercase tracking-wide text-orange-600 bg-orange-100 rounded-full px-4 py-1">
            Practice {questionNumber}/{totalQuestions} — doesn't count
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
              Question {questionNumber}/{totalQuestions}
            </span>
            <span className={`tabular-nums ${urgent ? "text-red-600" : "text-stone-700"}`}>
              {Math.ceil(remainingSeconds)}s
            </span>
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

      <div className="flex flex-col items-center gap-1">
        <div className="flex items-center gap-2">
          <RuleIndicator rule={question.activeRule} />
          <SpeakButton text={question.instructionText} onDuration={onInstructionAudioDuration} />
        </div>
        {ruleJustChanged && (
          <span className="font-display text-xs font-extrabold uppercase tracking-wide text-white bg-orange-600 rounded-full px-3 py-0.5 animate-pulse">
            New rule!
          </span>
        )}
      </div>

      <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4">
        <div className="flex items-center justify-center w-28 h-28 sm:w-32 sm:h-32 bg-white rounded-3xl border-2 border-stone-100 shadow-sm p-4">
          <ObjectShape attrs={question.target} colorblindMode={colorblindMode} className="w-full h-full" />
        </div>

        <div className="flex justify-center gap-4">
          {question.options.map((option, i) => (
            <ObjectCard
              key={i}
              attrs={option}
              onClick={() => onSelectOption(i)}
              disabled={answersLocked}
              colorblindMode={colorblindMode}
              highlight={
                mode === "practice" && practiceFeedback
                  ? i === question.correctOptionIndex
                    ? "correct"
                    : i === practiceFeedback.selectedOptionIndex
                      ? "incorrect"
                      : null
                  : null
              }
            />
          ))}
        </div>

        {mode === "practice" && practiceFeedback && (
          <div className="flex flex-col items-center gap-2">
            <span
              className={`font-display text-sm font-bold ${practiceFeedback.correct ? "text-green-600" : "text-red-600"}`}
            >
              {practiceFeedback.correct ? "That's right!" : "Not quite — look at the highlighted match."}
            </span>
            <PrimaryButton onClick={onContinuePractice} className="!px-6 !py-2 !text-base">
              Continue
            </PrimaryButton>
          </div>
        )}
      </div>

      {mode === "practice" && !practiceFeedback && onSkipPractice && (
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
