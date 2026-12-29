import { assetPath } from "../../../assetPath";

/** AI-illustrated (OpenArt / Recraft V4.1) flat-vector icons for spec
 * section 7 Category E (spatial reference objects) — the backdrop
 * furniture/containers that level 5's scenes anchor "above/below/inside/
 * outside" relationships to. */
export function SpatialRefIcon({ refId, className }: { refId: string; className?: string }) {
  return <img src={assetPath(`/followInstructions/spatial/${refId}.png`)} alt="" className={className} draggable={false} />;
}
