import { AnswerCard } from "./AnswerCard";
import { LivesDisplay } from "./LivesDisplay";
import { QuestionPrompt } from "./QuestionPrompt";
import { PrimaryButton } from "./PrimaryButton";
import { SpeakButton } from "./SpeakButton";
import type { AnswerEvent, GeneratedQuestion } from "../types";

export function GameplayScreen({
  mode,
  question,
  levelNumber,
  totalLevels,
  lives,
  maxLives,
  remainingSeconds,
  totalDurationSec,
  lastAnswer,
  onSelect,
  onSkipPractice,
}: {
  mode: "practice" | "playing";
  question: GeneratedQuestion;
  levelNumber: number;
  totalLevels: number;
  lives: number;
  maxLives: number;
  remainingSeconds: number;
  totalDurationSec: number;
  lastAnswer: AnswerEvent | null;
  onSelect: (optionIndex: number) => void;
  onSkipPractice?: () => void;
}) {
  const urgent = mode === "playing" && remainingSeconds <= 10;
  const showLifeLostFlash =
    mode === "playing" && lastAnswer && !lastAnswer.correct && lastAnswer.questionId !== question.id;

  return (
    <div className="flex flex-col h-full px-3 sm:px-5 py-3 gap-4 bg-stone-900 rounded-[2rem]">
      {mode === "practice" ? (
        <div className="flex items-center justify-center gap-3">
          <span className="font-display text-sm font-bold uppercase tracking-wide text-orange-400 bg-orange-900/40 rounded-full px-4 py-1">
            Practice — doesn't count
          </span>
          {onSkipPractice && (
            <button
              type="button"
              onClick={onSkipPractice}
              className="text-xs font-semibold text-stone-400 underline underline-offset-2"
            >
              Skip
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-display font-bold text-stone-200">
            <span>
              Level {levelNumber}/{totalLevels}
            </span>
            <LivesDisplay lives={lives} maxLives={maxLives} />
            <span className={`tabular-nums ${urgent ? "text-red-400" : "text-stone-200"}`}>
              {Math.ceil(remainingSeconds)}s
            </span>
          </div>
          <div className="flex gap-1">
            {Array.from({ length: totalLevels }, (_, i) => (
              <div
                key={i}
                className={`h-1.5 flex-1 rounded-full ${
                  i < levelNumber - 1
                    ? "bg-orange-500"
                    : i === levelNumber - 1
                      ? "bg-orange-300"
                      : "bg-stone-700"
                }`}
              />
            ))}
          </div>
          <div className="w-full h-1.5 rounded-full bg-stone-700 overflow-hidden">
            <div
              className={`h-full rounded-full transition-[width] duration-150 ease-linear ${urgent ? "bg-red-500" : "bg-orange-400"}`}
              style={{
                width: `${Math.max(0, Math.min(100, (remainingSeconds / totalDurationSec) * 100))}%`,
              }}
            />
          </div>
        </div>
      )}

      {showLifeLostFlash && (
        <div
          key={lastAnswer.timestamp}
          className="animate-toy-flash text-center text-sm font-display font-bold text-red-400"
        >
          Not quite — one life lost. Here's another try.
        </div>
      )}

      <div className="flex items-center justify-center gap-2">
        <span className="font-display text-base sm:text-lg font-bold text-stone-100">
          {question.mode === "odd-one-out" ? "Find the one that's different." : "What comes next?"}
        </span>
        <SpeakButton
          text={question.mode === "odd-one-out" ? "Find the one that's different." : "What comes next?"}
        />
      </div>

      {question.mode === "sequence" ? (
        <>
          <div className="flex-1 min-h-0 flex items-center justify-center">
            <QuestionPrompt question={question} />
          </div>
          <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto w-full pb-2">
            {question.options.map((opt, i) => (
              <AnswerCard
                key={i}
                elements={opt}
                onClick={() => onSelect(i)}
                disabled={false}
                flashIncorrect={false}
              />
            ))}
          </div>
        </>
      ) : (
        <div className="flex-1 min-h-0 flex items-center justify-center">
          <div className="grid grid-cols-2 gap-3 max-w-sm w-full">
            {question.options.map((opt, i) => (
              <AnswerCard
                key={i}
                elements={opt}
                onClick={() => onSelect(i)}
                disabled={false}
                flashIncorrect={false}
              />
            ))}
          </div>
        </div>
      )}

      {mode === "practice" && onSkipPractice && (
        <div className="flex justify-center pb-1">
          <PrimaryButton variant="ghost" onClick={onSkipPractice}>
            Skip practice, start for real
          </PrimaryButton>
        </div>
      )}
    </div>
  );
}
