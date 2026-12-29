import { CHART } from "./chartTokens";

const AXES = ["Memory", "Attention", "Reasoning", "Social Attention", "Emotion Recognition", "Language", "Processing Speed"];

/**
 * Preview of the larger BrainScore cognitive radar. Only the Memory axis has
 * a real value from this assessment — the rest are intentionally left
 * unplotted rather than fabricated, since Memory Safari only measures
 * recognition memory.
 */
export function CognitiveRadar({ memoryScore }: { memoryScore: number }) {
  const width = 340;
  const height = 240;
  const cx = width / 2;
  const cy = height / 2 - 6;
  const maxR = 68;
  const n = AXES.length;

  const angleFor = (i: number) => (Math.PI * 2 * i) / n - Math.PI / 2;
  const pointAt = (i: number, r: number) => ({
    x: cx + r * Math.cos(angleFor(i)),
    y: cy + r * Math.sin(angleFor(i)),
  });

  const rings = [0.25, 0.5, 0.75, 1];
  const memoryPoint = pointAt(0, (memoryScore / 100) * maxR);
  const center = { x: cx, y: cy };

  return (
    <div className="flex flex-col items-center gap-1">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-xs">
        {rings.map((f) => (
          <polygon
            key={f}
            points={Array.from({ length: n }, (_, i) => {
              const p = pointAt(i, f * maxR);
              return `${p.x},${p.y}`;
            }).join(" ")}
            fill="none"
            stroke={CHART.gridline}
            strokeWidth={1}
          />
        ))}

        {AXES.map((_, i) => {
          const p = pointAt(i, maxR);
          return (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={p.x}
              y2={p.y}
              stroke={CHART.gridline}
              strokeWidth={1}
            />
          );
        })}

        <line
          x1={center.x}
          y1={center.y}
          x2={memoryPoint.x}
          y2={memoryPoint.y}
          stroke={CHART.q1}
          strokeWidth={2}
          strokeLinecap="round"
        />
        <circle
          cx={memoryPoint.x}
          cy={memoryPoint.y}
          r={6}
          fill={CHART.q1}
          stroke={CHART.surface}
          strokeWidth={2}
        />
        <text
          x={memoryPoint.x + 10}
          y={memoryPoint.y - 8}
          fontSize="12"
          fontWeight="800"
          fill={CHART.q1}
        >
          {memoryScore.toFixed(0)}
        </text>

        {AXES.map((label, i) => {
          const p = pointAt(i, maxR + 16);
          const isMemory = i === 0;
          const cosA = Math.cos(angleFor(i));
          const textAnchor = cosA > 0.3 ? "start" : cosA < -0.3 ? "end" : "middle";
          const words = label.split(" ");
          const lineOffset = (words.length - 1) * 6;
          return (
            <text
              key={label}
              x={p.x}
              y={p.y}
              textAnchor={textAnchor}
              dominantBaseline="middle"
              fontSize="11"
              fontWeight={isMemory ? 800 : 500}
              fill={isMemory ? CHART.textPrimary : CHART.textMuted}
            >
              {words.map((word, wi) => (
                <tspan key={word} x={p.x} dy={wi === 0 ? -lineOffset : 12}>
                  {word}
                </tspan>
              ))}
            </text>
          );
        })}
      </svg>
      <span className="font-display text-sm font-bold text-safari-800">
        Memory score on the BrainScore radar
      </span>
      <span className="text-xs text-safari-600 text-center max-w-[240px]">
        The other four skills are measured by separate BrainScore games —
        they'll fill in here once those are played.
      </span>
    </div>
  );
}
