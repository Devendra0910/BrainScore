import { useId } from "react";
import { COLOUR_HEX, SIZE_SCALE } from "../objects";
import type { ObjectAttributes } from "../types";

const INK = "#1c1917";

/**
 * Renders one object's three attributes as an SVG shape inside a fixed-size
 * container (spec section 6: "keep the visual container size identical for
 * all objects" — only the shape inside scales with the size attribute).
 * `colorblindMode` adds a texture cue (stripes for red, dots for blue) so
 * the colour rule never depends on hue alone.
 */
export function ObjectShape({
  attrs,
  colorblindMode = false,
  className,
}: {
  attrs: ObjectAttributes;
  colorblindMode?: boolean;
  className?: string;
}) {
  const patternId = useId();
  const fill = colorblindMode ? `url(#${patternId})` : COLOUR_HEX[attrs.colour];
  const radius = 45 * SIZE_SCALE[attrs.size];

  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label="sorting object">
      {colorblindMode && (
        <defs>
          <pattern id={patternId} patternUnits="userSpaceOnUse" width={10} height={10} patternTransform="rotate(45)">
            <rect width={10} height={10} fill={COLOUR_HEX[attrs.colour]} />
            {attrs.colour === 0 ? (
              <rect width={4} height={10} fill="rgba(255,255,255,0.55)" />
            ) : (
              <circle cx={5} cy={5} r={2} fill="rgba(255,255,255,0.65)" />
            )}
          </pattern>
        </defs>
      )}

      {attrs.shape === 0 ? (
        <circle cx={50} cy={50} r={radius} fill={fill} stroke={INK} strokeWidth={2.5} />
      ) : (
        <rect
          x={50 - radius}
          y={50 - radius}
          width={radius * 2}
          height={radius * 2}
          rx={radius * 0.18}
          fill={fill}
          stroke={INK}
          strokeWidth={2.5}
        />
      )}
    </svg>
  );
}
