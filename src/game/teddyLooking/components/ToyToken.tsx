import { assetPath } from "../../../assetPath";
import type { ToyPlacement } from "../types";

/** A toy, positioned absolutely within a 0-1000 scene-space container using
 * percentage coordinates so it scales with the container regardless of
 * actual pixel size. Large touch target per spec section 10. */
export function ToyToken({
  toy,
  onClick,
  disabled,
  sizePercent = 15,
}: {
  toy: ToyPlacement;
  onClick: () => void;
  disabled: boolean;
  sizePercent?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={toy.name}
      className="absolute flex items-center justify-center rounded-2xl bg-white/90 shadow-sm border-2 border-stone-100 hover:border-orange-300 active:scale-95 transition-transform disabled:opacity-60 disabled:active:scale-100"
      style={{
        left: `${(toy.x / 1000) * 100}%`,
        top: `${(toy.y / 1000) * 100}%`,
        width: `${sizePercent}%`,
        height: `${sizePercent}%`,
        transform: "translate(-50%, -50%)",
      }}
    >
      <img src={assetPath(toy.asset)} alt="" className="w-[78%] h-[78%] object-contain" draggable={false} />
    </button>
  );
}
