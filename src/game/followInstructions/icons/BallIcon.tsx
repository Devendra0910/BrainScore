import { SIZE_SCALE } from "../config";
import { assetPath } from "../../../assetPath";
import type { ColourName, SizeName } from "../types";

/** AI-illustrated (OpenArt / Recraft V4.1) ball, one real image per colour
 * (spec section 7 Category F) — size is rendered by scaling within a fixed
 * container (spec section 8: "do not create separate image files for every
 * possible size variation"), matching how Q1/Q2 scale their own icons. */
export function BallIcon({
  colour,
  size = "large",
  className,
}: {
  colour: ColourName;
  size?: SizeName;
  className?: string;
}) {
  const scale = SIZE_SCALE[size];
  return (
    <div className={`flex items-center justify-center ${className ?? ""}`}>
      <img
        src={assetPath(`/followInstructions/objects/ball_${colour}.png`)}
        alt=""
        draggable={false}
        style={{ width: `${scale * 100}%`, height: `${scale * 100}%`, objectFit: "contain" }}
      />
    </div>
  );
}
