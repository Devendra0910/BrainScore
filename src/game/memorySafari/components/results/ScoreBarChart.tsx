import { CHART } from "./chartTokens";

interface BarDatum {
  label: string;
  sublabel: string;
  value: number;
  color: string;
}

/** Horizontal bar chart comparing the two round scores, each out of 100. */
export function ScoreBarChart({
  q1Score,
  q2Score,
  q1WeightPct,
  q2WeightPct,
}: {
  q1Score: number;
  q2Score: number;
  q1WeightPct: number;
  q2WeightPct: number;
}) {
  const data: BarDatum[] = [
    {
      label: "Round 1",
      sublabel: `Basic · 5 animals · counts ${q1WeightPct}%`,
      value: q1Score,
      color: CHART.q1,
    },
    {
      label: "Round 2",
      sublabel: `Advanced · 10 animals · counts ${q2WeightPct}%`,
      value: q2Score,
      color: CHART.q2,
    },
  ];
  const maxTrack = 220;

  return (
    <div className="flex flex-col gap-5 w-full">
      {data.map((d) => {
        const width = Math.max(4, (d.value / 100) * maxTrack);
        return (
          <div key={d.label} className="flex items-center gap-3">
            <div className="w-36 shrink-0 text-right">
              <div className="font-display font-bold text-safari-800 text-sm">
                {d.label}
              </div>
              <div className="text-xs text-safari-600">{d.sublabel}</div>
            </div>
            <svg
              viewBox={`0 0 ${maxTrack + 60} 24`}
              className="flex-1"
              style={{ maxWidth: maxTrack + 60 }}
            >
              <rect
                x={0}
                y={2}
                width={maxTrack}
                height={20}
                rx={10}
                fill={CHART.gridline}
              />
              <rect
                x={0}
                y={2}
                width={width}
                height={20}
                rx={10}
                fill={d.color}
              />
              <text
                x={width + 8}
                y={17}
                fontSize="13"
                fontWeight="700"
                fill={CHART.textPrimary}
              >
                {d.value.toFixed(1)}
                <tspan fontSize="10" fontWeight="500" fill={CHART.textMuted}>
                  {" "}
                  /100
                </tspan>
              </text>
            </svg>
          </div>
        );
      })}
    </div>
  );
}
