import { CompositeGlyph } from "../shapes";
import type { GeneratedQuestion } from "../types";

function BlankCell() {
  return (
    <div
      className="flex items-center justify-center rounded-xl border-4 border-dashed border-orange-300 bg-orange-50 min-w-[64px] min-h-[64px] aspect-square"
      aria-label="missing element"
    >
      <span className="font-display text-3xl font-extrabold text-orange-400">?</span>
    </div>
  );
}

export function QuestionPrompt({ question }: { question: GeneratedQuestion }) {
  return (
    <div
      className="grid gap-2 sm:gap-3 justify-center items-center"
      style={{
        gridTemplateColumns: `repeat(${question.cols}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${question.rows}, minmax(0, 1fr))`,
      }}
    >
      {question.cells.map((cell, i) =>
        cell.kind === "blank" ? (
          <BlankCell key={i} />
        ) : (
          <div
            key={i}
            className="flex items-center justify-center rounded-xl bg-stone-50 min-w-[64px] min-h-[64px] aspect-square p-1"
          >
            <CompositeGlyph elements={cell.elements} />
          </div>
        ),
      )}
    </div>
  );
}
