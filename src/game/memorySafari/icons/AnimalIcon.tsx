import { assetPath } from "../../../assetPath";
import type { AnimalId } from "../types";

/**
 * AI-illustrated (OpenArt / Recraft V4.1), flat-vector style icon for every
 * animal in the collection — one consistent character "family" so
 * pre-readers can tell them apart by shape and color, not by art-style
 * drift between animals.
 */
export function AnimalIcon({
  id,
  className,
}: {
  id: AnimalId;
  className?: string;
}) {
  return (
    <img
      src={assetPath(`/animals/${id}.png`)}
      alt=""
      className={className}
      draggable={false}
    />
  );
}
