const SERIES_COLOR = "#2a78d6"; // validated categorical slot 1 — see dataviz skill
const GRIDLINE = "#e1e0d9";
const TEXT_PRIMARY = "#0b0b0b";
const TEXT_MUTED = "#898781";

export interface CognitiveAxisScore {
  label: string;
  /** 0-100, or null if that domain hasn't been assessed yet. */
  value: number | null;
}

/**
 * A radar preview of the full BrainScore cognitive profile. Axes without a
 * value are rendered as empty, muted spokes rather than a fabricated 0 —
 * each domain only lights up once its own game has actually been played.
 * Populated axes are connected into a closed, filled profile shape (once at
 * least 3 domains are assessed) rather than left as an open line.
 */
export function CognitiveRadarChart({ axes }: { axes: CognitiveAxisScore[] }) {
  const width = 520;
  const height = 400;
  const cx = width / 2;
  const cy = height / 2 - 10;
  const maxR = 120;
  const n = axes.length;

  const angleFor = (i: number) => (Math.PI * 2 * i) / n - Math.PI / 2;
  const pointAt = (i: number, r: number) => ({
    x: cx + r * Math.cos(angleFor(i)),
    y: cy + r * Math.sin(angleFor(i)),
  });

  const rings = [0.25, 0.5, 0.75, 1];
  const populated = axes
    .map((a, i) => ({ ...a, i }))
    .filter((a) => a.value !== null) as {
    label: string;
    value: number;
    i: number;
  }[];

  const pointsForLine = populated.map((a) => pointAt(a.i, (a.value / 100) * maxR));
  const linePath = pointsForLine
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");
  const closedLinePath = linePath ? `${linePath} Z` : "";

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-lg">
      {rings.map((f) => (
        <polygon
          key={f}
          points={Array.from({ length: n }, (_, i) => {
            const p = pointAt(i, f * maxR);
            return `${p.x},${p.y}`;
          }).join(" ")}
          fill="none"
          stroke={GRIDLINE}
          strokeWidth={1}
        />
      ))}

      {axes.map((_, i) => {
        const p = pointAt(i, maxR);
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={p.x}
            y2={p.y}
            stroke={GRIDLINE}
            strokeWidth={1}
          />
        );
      })}

      {populated.length > 1 && (
        <path
          d={closedLinePath}
          fill={SERIES_COLOR}
          fillOpacity={populated.length > 2 ? 0.2 : 0}
          stroke={SERIES_COLOR}
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      )}

      {populated.map((a) => {
        const p = pointAt(a.i, (a.value / 100) * maxR);
        return (
          <g key={a.label}>
            <circle cx={p.x} cy={p.y} r={7} fill={SERIES_COLOR} stroke="#fff" strokeWidth={2.5} />
            <text
              x={p.x}
              y={p.y - 13}
              textAnchor="middle"
              fontSize="14"
              fontWeight="800"
              fill={SERIES_COLOR}
            >
              {Math.round(a.value)}
            </text>
          </g>
        );
      })}

      {axes.map((axis, i) => {
        const p = pointAt(i, maxR + 24);
        const cosA = Math.cos(angleFor(i));
        const textAnchor = cosA > 0.3 ? "start" : cosA < -0.3 ? "end" : "middle";
        const words = axis.label.split(" ");
        const lineOffset = (words.length - 1) * 7;
        const isPopulated = axis.value !== null;
        return (
          <text
            key={axis.label}
            x={p.x}
            y={p.y}
            textAnchor={textAnchor}
            dominantBaseline="middle"
            fontSize="13"
            fontWeight={isPopulated ? 800 : 500}
            fill={isPopulated ? TEXT_PRIMARY : TEXT_MUTED}
          >
            {words.map((word, wi) => (
              <tspan key={word} x={p.x} dy={wi === 0 ? -lineOffset : 14}>
                {word}
              </tspan>
            ))}
          </text>
        );
      })}
    </svg>
  );
}
