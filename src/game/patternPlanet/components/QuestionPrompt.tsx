import { CompositeGlyph } from "../shapes";
import type { GeneratedQuestion } from "../types";

/** `clamp()` lets each cell shrink smoothly on narrow phones instead of a
 * fixed 64px floor forcing the whole row wider than the viewport. */
const CELL_SIZE = "min-w-[clamp(36px,12vw,64px)] min-h-[clamp(36px,12vw,64px)]";

function BlankCell() {
  return (
    <div
      className={`flex items-center justify-center rounded-xl border-4 border-dashed border-orange-300 bg-orange-50 aspect-square ${CELL_SIZE}`}
      aria-label="missing element"
    >
      <span className="font-display text-2xl sm:text-3xl font-extrabold text-orange-400">?</span>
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
            className={`flex items-center justify-center rounded-xl bg-stone-50 aspect-square p-1 ${CELL_SIZE}`}
          >
            <CompositeGlyph elements={cell.elements} />
          </div>
        ),
      )}
    </div>
  );
}
