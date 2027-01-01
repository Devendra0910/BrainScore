import { ANSWER_LABELS, DOMAIN_LABEL } from "../config";
import type { AnswerValue, QuestionnaireItem } from "../types";

const ANSWER_ORDER: AnswerValue[] = [0, 1, 2];

export function QuestionScreen({
  item,
  questionNumber,
  totalQuestions,
  selectedAnswer,
  onAnswer,
  onBack,
}: {
  item: QuestionnaireItem;
  questionNumber: number;
  totalQuestions: number;
  selectedAnswer: AnswerValue | null;
  onAnswer: (value: AnswerValue) => void;
  onBack: () => void;
}) {
  return (
    <div className="flex flex-col h-full px-4 sm:px-6 py-4 gap-4">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-sm font-display font-bold text-stone-700">
          <span>
            Question {questionNumber}/{totalQuestions}
          </span>
          <span className="text-blue-600">{DOMAIN_LABEL[item.domain]}</span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-stone-200 overflow-hidden">
          <div
            className="h-full rounded-full bg-blue-500 transition-[width] duration-200 ease-linear"
            style={{ width: `${((questionNumber - 1) / totalQuestions) * 100}%` }}
          />
        </div>
      </div>

      <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-6 max-w-lg mx-auto w-full">
        <p className="font-display text-xl sm:text-2xl font-bold text-stone-800 text-center leading-snug">
          {item.text}
        </p>

        <div className="flex flex-col gap-3 w-full">
          {ANSWER_ORDER.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => onAnswer(value)}
              className={`font-display text-base sm:text-lg font-semibold rounded-2xl px-6 py-4 border-2 transition-colors text-left ${
                selectedAnswer === value
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-stone-700 border-stone-200 hover:border-blue-300"
              }`}
            >
              {ANSWER_LABELS[value]}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-center pb-1">
        <button
          type="button"
          onClick={onBack}
          disabled={questionNumber === 1}
          className="text-sm font-semibold text-stone-500 underline underline-offset-2 disabled:opacity-0 disabled:pointer-events-none"
        >
          Back
        </button>
      </div>
    </div>
  );
}
