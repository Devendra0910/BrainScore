import { SIZE_SCALE } from "../config";
import { assetPath } from "../../../assetPath";
import type { ColourName, SizeName } from "../types";

/** AI-illustrated (OpenArt / Recraft V4.1) car, one real image per colour
 * (spec section 7 Category F) — size is rendered by scaling within a fixed
 * container, matching BallIcon. */
export function CarIcon({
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
        src={assetPath(`/followInstructions/objects/car_${colour}.png`)}
        alt=""
        draggable={false}
        style={{ width: `${scale * 100}%`, height: `${scale * 100}%`, objectFit: "contain" }}
      />
    </div>
  );
}
