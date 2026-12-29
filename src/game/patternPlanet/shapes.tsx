import { COLOR_HEX, COLOR_TEXTURE } from "./colors";
import type { ShapeKind, SizeKind, VisualElement } from "./types";

const SIZE_PX: Record<SizeKind, number> = { sm: 64, md: 88, lg: 112 };

function regularPolygonPoints(
  cx: number,
  cy: number,
  r: number,
  n: number,
  rotationOffsetDeg: number,
): string {
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const angle = ((360 / n) * i + rotationOffsetDeg) * (Math.PI / 180);
    pts.push(`${cx + r * Math.sin(angle)},${cy - r * Math.cos(angle)}`);
  }
  return pts.join(" ");
}

function starPoints(cx: number, cy: number, rOuter: number, rInner: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? rOuter : rInner;
    const angle = (36 * i - 90) * (Math.PI / 180);
    pts.push(`${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`);
  }
  return pts.join(" ");
}

interface Paint {
  fill: string;
  stroke: string;
  strokeWidth: number;
}

/** The fill/stroke geometry for one shape, pointing "up"/canonical at rotation 0. */
function ShapeGeometry({ shape, paint }: { shape: ShapeKind; paint: Paint }) {
  switch (shape) {
    case "circle":
      return <circle cx={50} cy={50} r={38} {...paint} />;
    case "square":
      return <rect x={14} y={14} width={72} height={72} rx={6} {...paint} />;
    case "triangle":
      return <polygon points="50,10 90,85 10,85" {...paint} />;
    case "rectangle":
      return <rect x={6} y={26} width={88} height={48} rx={6} {...paint} />;
    case "diamond":
      return <polygon points="50,6 94,50 50,94 6,50" {...paint} />;
    case "pentagon":
      return <polygon points={regularPolygonPoints(50, 52, 42, 5, 0)} {...paint} />;
    case "hexagon":
      return <polygon points={regularPolygonPoints(50, 50, 42, 6, 30)} {...paint} />;
    case "star":
      return <polygon points={starPoints(50, 52, 42, 17)} {...paint} />;
    case "crescent":
      return (
        <path
          d="M62 10 A40 40 0 1 0 62 90 A32 32 0 1 1 62 10 Z"
          {...paint}
        />
      );
    case "cross":
      return (
        <path
          d="M36 10 H64 V36 H90 V64 H64 V90 H36 V64 H10 V36 H36 Z"
          {...paint}
        />
      );
    case "heart":
      return (
        <path
          d="M50 88 C20 65 8 45 8 28 C8 12 22 4 34 10 C42 14 48 22 50 28 C52 22 58 14 66 10 C78 4 92 12 92 28 C92 45 80 65 50 88 Z"
          {...paint}
        />
      );
    case "oval":
      return <ellipse cx={50} cy={50} rx={44} ry={28} {...paint} />;
    case "semicircle":
      return <path d="M10 60 A40 40 0 0 1 90 60 Z" {...paint} />;
    case "trapezoid":
      return <polygon points="26,20 74,20 92,82 8,82" {...paint} />;
    case "arrow":
      return (
        <path
          d="M50 6 L84 46 L62 46 L62 94 L38 94 L38 46 L16 46 Z"
          {...paint}
        />
      );
    case "chevron":
      return (
        <path
          d="M14 66 L50 24 L86 66 L72 78 L50 52 L28 78 Z"
          {...paint}
        />
      );
    case "flag":
      return (
        <>
          <rect x={44} y={6} width={6} height={88} fill="#57534e" />
          <path d="M50 10 L88 26 L50 42 Z" {...paint} />
        </>
      );
    case "lshape":
      return <polygon points="18,18 46,18 46,62 82,62 82,82 18,82" {...paint} />;
    case "tshape":
      return <polygon points="16,18 84,18 84,40 62,40 62,82 38,82 38,40 16,40" {...paint} />;
    default:
      return <circle cx={50} cy={50} r={38} {...paint} />;
  }
}

function MarkingOverlay({ marking }: { marking: VisualElement["marking"] }) {
  if (marking === "dot") {
    return <circle cx={50} cy={50} r={7} fill="#fafaf9" stroke="#1c1917" strokeWidth={2} />;
  }
  if (marking === "ring") {
    return <circle cx={50} cy={50} r={14} fill="none" stroke="#fafaf9" strokeWidth={4} />;
  }
  if (marking === "stripe") {
    return <rect x={22} y={46} width={56} height={8} rx={4} fill="#fafaf9" />;
  }
  return null;
}

let patternIdCounter = 0;

/** Renders one VisualElement as a self-contained SVG. */
export function ShapeGlyph({
  element,
  className,
}: {
  element: VisualElement;
  className?: string;
}) {
  const px = SIZE_PX[element.size];
  const hex = COLOR_HEX[element.color];
  const texture = COLOR_TEXTURE[element.color];
  const patternId = nextPatternId(element.color);

  // White has little contrast against the white card background on its own —
  // give it a bold dark outline so it stays clearly visible instead of
  // reading as a blank/empty option.
  const isWhite = element.color === "white";
  const strokeColor = isWhite ? "#292524" : hex;

  const paint =
    element.fill === "solid"
      ? { fill: texture === "none" ? hex : `url(#${patternId})`, stroke: strokeColor, strokeWidth: isWhite ? 4 : 2 }
      : { fill: "none", stroke: strokeColor, strokeWidth: 6 };

  // rotate(deg, cx, cy) is already self-contained around (50,50) — a separate
  // transform-origin would double-apply that pivot. The reflection scale has
  // no built-in pivot, so it's wrapped in its own translate pair to mirror
  // around the shape's own centre instead of the SVG's (0,0) origin.
  const transform = element.reflected
    ? `rotate(${element.rotationDeg} 50 50) translate(50 0) scale(-1 1) translate(-50 0)`
    : `rotate(${element.rotationDeg} 50 50)`;

  return (
    <svg
      viewBox="0 0 100 100"
      width={px}
      height={px}
      style={{ maxWidth: "100%", maxHeight: "100%" }}
      className={className}
      role="img"
      aria-label={`${element.color} ${element.shape}`}
    >
      <defs>
        <PatternDef id={patternId} hex={hex} texture={texture} />
      </defs>
      <g transform={transform}>
        <ShapeGeometry shape={element.shape} paint={paint} />
      </g>
      {element.fill === "solid" && <MarkingOverlay marking={element.marking} />}
    </svg>
  );
}

function nextPatternId(color: string): string {
  // Just needs to be unique per rendered glyph to avoid SVG <defs> id
  // collisions when many glyphs render on one page simultaneously.
  patternIdCounter += 1;
  return `pp-pattern-${color}-${patternIdCounter}`;
}

function PatternDef({
  id,
  hex,
  texture,
}: {
  id: string;
  hex: string;
  texture: string;
}) {
  if (texture === "none") return null;
  if (texture === "dots") {
    return (
      <pattern id={id} width={10} height={10} patternUnits="userSpaceOnUse">
        <rect width={10} height={10} fill={hex} />
        <circle cx={5} cy={5} r={1.8} fill="#fff" opacity={0.6} />
      </pattern>
    );
  }
  if (texture === "lines-h") {
    return (
      <pattern id={id} width={10} height={10} patternUnits="userSpaceOnUse">
        <rect width={10} height={10} fill={hex} />
        <rect width={10} height={3} fill="#fff" opacity={0.35} />
      </pattern>
    );
  }
  if (texture === "lines-d") {
    return (
      <pattern
        id={id}
        width={10}
        height={10}
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <rect width={10} height={10} fill={hex} />
        <rect width={10} height={3} fill="#fff" opacity={0.35} />
      </pattern>
    );
  }
  if (texture === "rings") {
    return (
      <pattern id={id} width={14} height={14} patternUnits="userSpaceOnUse">
        <rect width={14} height={14} fill={hex} />
        <circle cx={7} cy={7} r={4} fill="none" stroke="#fff" strokeWidth={1.5} opacity={0.5} />
      </pattern>
    );
  }
  return null;
}

/** Renders a composite cell (1+ elements shown side by side, e.g. "arrow + 3 dots"). */
export function CompositeGlyph({
  elements,
  className,
}: {
  elements: VisualElement[];
  className?: string;
}) {
  return (
    <div
      className={`flex flex-wrap items-center justify-center gap-1 max-w-full ${className ?? ""}`}
    >
      {elements.flatMap((el, elIdx) =>
        Array.from({ length: el.quantity }, (_, i) => (
          <ShapeGlyph key={`${elIdx}-${i}`} element={el} />
        )),
      )}
    </div>
  );
}
