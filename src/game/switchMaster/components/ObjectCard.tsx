import { ObjectShape } from "./ObjectShape";
import type { ObjectAttributes } from "../types";

/** One clickable reference-object option. Large touch target, consistent
 * size for every object (spec section 14: "Two large reference object
 * cards... Large touch targets"). */
export function ObjectCard({
  attrs,
  onClick,
  disabled,
  colorblindMode,
  highlight,
}: {
  attrs: ObjectAttributes;
  onClick: () => void;
  disabled: boolean;
  colorblindMode: boolean;
  /** "correct" | "incorrect" | null — only ever used in practice mode, since
   * scored gameplay never reveals correctness (spec section 5, rule 11). */
  highlight?: "correct" | "incorrect" | null;
}) {
  const highlightClasses =
    highlight === "correct"
      ? "border-green-500 ring-4 ring-green-200"
      : highlight === "incorrect"
        ? "border-red-500 ring-4 ring-red-200"
        : "border-stone-100 hover:border-orange-300";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label="sorting object option"
      className={`flex items-center justify-center rounded-3xl bg-white border-2 shadow-sm transition-colors w-28 h-28 sm:w-32 sm:h-32 p-4 disabled:opacity-70 ${highlightClasses}`}
    >
      <ObjectShape attrs={attrs} colorblindMode={colorblindMode} className="w-full h-full" />
    </button>
  );
}
