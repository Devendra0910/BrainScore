import { CompositeGlyph } from "../shapes";
import type { VisualElement } from "../types";

export function AnswerCard({
  elements,
  onClick,
  disabled,
  flashIncorrect,
}: {
  elements: VisualElement[];
  onClick: () => void;
  disabled: boolean;
  flashIncorrect: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`relative flex items-center justify-center rounded-2xl bg-white border-2 shadow-sm transition-colors duration-150 aspect-square min-h-20 ${
        flashIncorrect ? "border-red-400 bg-red-50" : "border-stone-100 hover:border-orange-300"
      } disabled:opacity-60`}
    >
      <CompositeGlyph elements={elements} />
    </button>
  );
}
