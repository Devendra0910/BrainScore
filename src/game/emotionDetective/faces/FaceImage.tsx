import { faceImagePath } from "./faceAssets";
import { assetPath } from "../../../assetPath";
import type { EmotionKind, Intensity } from "../types";

export interface FaceImageProps {
  characterId: string;
  emotion: EmotionKind;
  intensity: Intensity;
  highlighted?: boolean;
  className?: string;
}

/** Renders a character's AI-generated emotion portrait (spec section 7) —
 * replaces the earlier hand-coded SVG face renderer. */
export function FaceImage({ characterId, emotion, intensity, highlighted = false, className }: FaceImageProps) {
  return (
    <div className={`relative ${className ?? ""}`}>
      {highlighted && (
        <div className="absolute inset-0 rounded-full border-[3px] border-dashed border-stone-500" />
      )}
      <img
        src={assetPath(faceImagePath(characterId, emotion, intensity))}
        alt={`${characterId} face`}
        className="w-full h-full object-contain"
      />
    </div>
  );
}
