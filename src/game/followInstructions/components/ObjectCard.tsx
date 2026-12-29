import { ObjectIcon } from "../icons/ObjectIcon";
import type { GameObject } from "../types";

/** One clickable object option. `selectionOrder` only ever communicates
 * *that* an object has been selected and in what position — never whether
 * it was correct (spec section 12: "selection indicators should only
 * communicate that an object has been selected"). */
export function ObjectCard({
  object,
  selectionOrder,
  onClick,
  disabled,
}: {
  object: GameObject;
  selectionOrder: number | null;
  onClick: () => void;
  disabled: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || selectionOrder !== null}
      aria-label="selectable object"
      className={`relative flex items-center justify-center rounded-2xl bg-white border-2 shadow-sm transition-colors aspect-square min-h-20 p-2.5 disabled:opacity-80 ${
        selectionOrder !== null ? "border-orange-500 ring-4 ring-orange-200" : "border-stone-100 hover:border-orange-300"
      }`}
    >
      <ObjectIcon object={object} className="w-full h-full" />
      {selectionOrder !== null && (
        <span className="absolute -top-2 -right-2 flex items-center justify-center w-7 h-7 rounded-full bg-orange-600 text-white font-display text-sm font-extrabold shadow-sm">
          {selectionOrder}
        </span>
      )}
    </button>
  );
}
