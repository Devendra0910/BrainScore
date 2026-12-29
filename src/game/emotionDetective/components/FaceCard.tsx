import { FaceImage } from "../faces/FaceImage";
import type { FaceOption } from "../types";

/** One clickable facial expression option. Consistent size and a large
 * touch target per spec section 11 ("Bottom section"). */
export function FaceCard({
  option,
  onClick,
  disabled,
}: {
  option: FaceOption;
  onClick: () => void;
  disabled: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={`${option.emotion} face`}
      className="flex items-center justify-center rounded-2xl bg-white border-2 border-stone-100 hover:border-orange-300 shadow-sm transition-colors aspect-square min-h-24 p-2 disabled:opacity-60"
    >
      <FaceImage characterId={option.characterId} emotion={option.emotion} intensity={option.intensity} className="w-full h-full" />
    </button>
  );
}
