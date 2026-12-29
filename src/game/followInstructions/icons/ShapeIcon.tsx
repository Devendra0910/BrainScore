import { COLOUR_HEX, SIZE_SCALE } from "../config";
import type { ColourName, ShapeName, SizeName } from "../types";

const INK = "#1c1917";

function shapePath(shape: ShapeName, r: number): { kind: "circle" | "rect" | "path"; props: Record<string, unknown> } {
  const cx = 50;
  const cy = 50;
  switch (shape) {
    case "circle":
      return { kind: "circle", props: { cx, cy, r } };
    case "square":
      return { kind: "rect", props: { x: cx - r, y: cy - r, width: r * 2, height: r * 2, rx: r * 0.18 } };
    case "rectangle":
      return {
        kind: "rect",
        props: { x: cx - r * 1.25, y: cy - r * 0.75, width: r * 2.5, height: r * 1.5, rx: r * 0.18 },
      };
    case "triangle": {
      const p = `M ${cx} ${cy - r} L ${cx + r} ${cy + r * 0.85} L ${cx - r} ${cy + r * 0.85} Z`;
      return { kind: "path", props: { d: p } };
    }
    case "diamond": {
      const p = `M ${cx} ${cy - r} L ${cx + r} ${cy} L ${cx} ${cy + r} L ${cx - r} ${cy} Z`;
      return { kind: "path", props: { d: p } };
    }
    case "star": {
      const points: string[] = [];
      for (let i = 0; i < 10; i++) {
        const angle = (Math.PI / 5) * i - Math.PI / 2;
        const radius = i % 2 === 0 ? r : r * 0.45;
        points.push(`${cx + radius * Math.cos(angle)},${cy + radius * Math.sin(angle)}`);
      }
      return { kind: "path", props: { d: `M ${points.join(" L ")} Z` } };
    }
  }
}

export function ShapeIcon({
  shape,
  colour,
  size = "large",
  className,
}: {
  shape: ShapeName;
  colour: ColourName;
  size?: SizeName;
  className?: string;
}) {
  const r = 42 * SIZE_SCALE[size];
  const { kind, props } = shapePath(shape, r);
  const fill = COLOUR_HEX[colour];

  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label={`${colour} ${shape}`}>
      {kind === "circle" && <circle {...(props as object)} fill={fill} stroke={INK} strokeWidth={2.5} />}
      {kind === "rect" && <rect {...(props as object)} fill={fill} stroke={INK} strokeWidth={2.5} />}
      {kind === "path" && (
        <path {...(props as object)} fill={fill} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      )}
    </svg>
  );
}
