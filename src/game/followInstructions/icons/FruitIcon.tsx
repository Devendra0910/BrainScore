import { assetPath } from "../../../assetPath";

/** AI-illustrated (OpenArt / Recraft V4.1) flat-vector icons for spec section
 * 7 Category C (fruits and vegetables) — no existing BrainScore asset
 * library covers this category, so these were generated fresh, matching the
 * house flat-vector style used by Q1's animals and Q2's toys. */
export function FruitIcon({ fruitId, className }: { fruitId: string; className?: string }) {
  return <img src={assetPath(`/followInstructions/fruits/${fruitId}.png`)} alt="" className={className} draggable={false} />;
}
