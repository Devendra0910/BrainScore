import { ObjectCard } from "./ObjectCard";
import { PrimaryButton } from "./PrimaryButton";
import { SpatialScene } from "./SpatialScene";
import type { GeneratedQuestion, Language } from "../types";

export function GameplayScreen({
  mode,
  question,
  questionNumber,
  totalQuestions,
  activeRemainingSeconds,
  budgetSec,
  language,
  selections,
  selectionEnabled,
  replayCount,
  maxReplaysPerQuestion,
  onSelect,
  onReplay,
  onSkipPractice,
  practiceFeedback,
  onContinuePractice,
}: {
  mode: "practice" | "playing";
  question: GeneratedQuestion;
  questionNumber: number;
  totalQuestions: number;
  activeRemainingSeconds: number;
  budgetSec: number;
  language: Language;
  selections: string[];
  selectionEnabled: boolean;
  replayCount: number;
  maxReplaysPerQuestion: number;
  onSelect: (objectId: string) => void;
  onReplay?: () => void;
  onSkipPractice?: () => void;
  practiceFeedback?: { correct: boolean } | null;
  onContinuePractice?: () => void;
}) {
  const urgent = mode === "playing" && activeRemainingSeconds <= 15;
  const byId = new Map(question.objects.map((o) => [o.id, o]));
  const orderedObjects = question.objectPositions.map((id) => byId.get(id)!);

  return (
    <div className="flex flex-col h-full px-3 sm:px-5 py-3 gap-3 bg-stone-50 rounded-[2rem] overflow-hidden">
      {mode === "practice" ? (
        <div className="flex items-center justify-center gap-3">
          <span className="font-display text-sm font-bold uppercase tracking-wide text-orange-600 bg-orange-100 rounded-full px-4 py-1">
            Practice {questionNumber}/{totalQuestions} — doesn't count
          </span>
          {onSkipPractice && !practiceFeedback && (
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
              Level {questionNumber}/{totalQuestions}
            </span>
            <span className={`tabular-nums ${urgent ? "text-red-600" : "text-stone-700"}`}>
              {Math.ceil(activeRemainingSeconds)}s
            </span>
          </div>
          <div className="flex gap-1">
            {Array.from({ length: totalQuestions }, (_, i) => (
              <div
                key={i}
                className={`h-1.5 flex-1 rounded-full ${
                  i < questionNumber - 1 ? "bg-orange-500" : i === questionNumber - 1 ? "bg-orange-300" : "bg-stone-200"
                }`}
              />
            ))}
          </div>
          <div className="w-full h-1.5 rounded-full bg-stone-200 overflow-hidden">
            <div
              className={`h-full rounded-full transition-[width] duration-150 ease-linear ${urgent ? "bg-red-500" : "bg-orange-400"}`}
              style={{ width: `${Math.max(0, Math.min(100, (activeRemainingSeconds / budgetSec) * 100))}%` }}
            />
          </div>
        </div>
      )}

      <div className="flex flex-col items-center gap-1">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center justify-center w-10 h-10 rounded-full border-2 ${
              selectionEnabled ? "border-orange-200 bg-white text-orange-600" : "border-orange-400 bg-orange-100 text-orange-600 animate-pulse"
            }`}
            aria-label={selectionEnabled ? "audio finished" : "playing instruction"}
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
              <path d="M4 9v6h4l5 5V4L8 9H4z" />
            </svg>
          </span>
          <span className="font-display text-base sm:text-lg font-bold text-stone-800 text-center max-w-sm">
            {question.instruction[language]}
          </span>
          {mode === "playing" && onReplay && (
            <button
              type="button"
              onClick={onReplay}
              disabled={!selectionEnabled || replayCount >= maxReplaysPerQuestion}
              aria-label="replay instruction"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border-2 border-orange-300 bg-white text-orange-600 disabled:opacity-30"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M4 4v5h5M20 20v-5h-5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M5 13a7 7 0 1 0 2-5" strokeLinecap="round" />
              </svg>
            </button>
          )}
        </div>
        {!selectionEnabled && <span className="text-xs text-stone-400">Listen to the instruction first…</span>}
      </div>

      <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3 overflow-y-auto">
        {question.level === 5 && question.sceneReferenceId ? (
          <SpatialScene
            referenceId={question.sceneReferenceId}
            objects={question.objects}
            objectPositions={question.objectPositions}
            selections={selections}
            onSelect={onSelect}
            selectionEnabled={selectionEnabled}
          />
        ) : (
          <div
            className={`grid gap-3 w-full max-w-sm ${orderedObjects.length > 4 ? "grid-cols-3" : "grid-cols-2"}`}
          >
            {orderedObjects.map((o) => {
              const order = selections.indexOf(o.id);
              return (
                <ObjectCard
                  key={o.id}
                  object={o}
                  selectionOrder={order === -1 ? null : order + 1}
                  onClick={() => onSelect(o.id)}
                  disabled={!selectionEnabled}
                />
              );
            })}
          </div>
        )}

        {question.requiredSelections > 1 && (
          <div className="flex items-center gap-2 text-sm font-display font-bold text-stone-600">
            <span>
              {selections.length}/{question.requiredSelections} selected
            </span>
            {selections.length > 0 && (
              <span className="text-orange-600">{selections.map((_, i) => i + 1).join(" → ")}</span>
            )}
          </div>
        )}

        {mode === "practice" && practiceFeedback && (
          <div className="flex flex-col items-center gap-2">
            <span className={`font-display text-sm font-bold ${practiceFeedback.correct ? "text-green-600" : "text-red-600"}`}>
              {practiceFeedback.correct ? "That's right!" : "Not quite — here's the correct order."}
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
