import { CHART } from "./chartTokens";

/** Single-series line: recognition accuracy (%) in Round 1 vs Round 2. */
export function AccuracyLineChart({
  q1Accuracy,
  q2Accuracy,
}: {
  q1Accuracy: number;
  q2Accuracy: number;
}) {
  const width = 280;
  const height = 170;
  const padL = 40;
  const padR = 34;
  const padB = 36;
  const padT = 20;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const x = (load: number) => padL + ((load - 5) / (10 - 5)) * plotW;
  const y = (pct: number) => padT + (1 - pct / 100) * plotH;

  const points = [
    { x: x(5), round: "Round 1", sub: "5 animals", value: q1Accuracy, anchor: "middle" as const },
    { x: x(10), round: "Round 2", sub: "10 animals", value: q2Accuracy, anchor: "middle" as const },
  ];
  const gridLevels = [0, 50, 100];

  return (
    <div className="flex flex-col items-center gap-1">
      <span className="font-display text-sm font-bold text-safari-800">
        Accuracy by round
      </span>
      <span className="text-xs text-safari-600 text-center max-w-[220px] -mt-0.5 mb-1">
        Percent of target animals found correctly, before speed is factored
        in.
      </span>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-xs">
        {gridLevels.map((level) => (
          <g key={level}>
            <line
              x1={padL}
              x2={width - padR}
              y1={y(level)}
              y2={y(level)}
              stroke={CHART.gridline}
              strokeWidth={1}
            />
            <text
              x={padL - 8}
              y={y(level) + 4}
              textAnchor="end"
              fontSize="10"
              fill={CHART.textMuted}
            >
              {level}%
            </text>
          </g>
        ))}

        <line
          x1={points[0].x}
          y1={y(points[0].value)}
          x2={points[1].x}
          y2={y(points[1].value)}
          stroke={CHART.q1}
          strokeWidth={2}
          strokeLinecap="round"
        />

        {points.map((p) => (
          <g key={p.round}>
            <circle
              cx={p.x}
              cy={y(p.value)}
              r={6}
              fill={CHART.q1}
              stroke={CHART.surface}
              strokeWidth={2}
            />
            <text
              x={p.x}
              y={y(p.value) - 12}
              textAnchor={p.anchor}
              fontSize="12"
              fontWeight="700"
              fill={CHART.textPrimary}
            >
              {p.value.toFixed(0)}%
            </text>
            <text
              x={p.x}
              y={height - 22}
              textAnchor={p.anchor}
              fontSize="10"
              fontWeight="700"
              fill={CHART.textSecondary}
            >
              {p.round}
            </text>
            <text
              x={p.x}
              y={height - 10}
              textAnchor={p.anchor}
              fontSize="9"
              fill={CHART.textMuted}
            >
              {p.sub}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
