import { CHART } from "./chartTokens";

/** Semicircular gauge for the final Memory BrainScore out of 100. */
export function ScoreGauge({
  score,
  q1WeightPct,
  q2WeightPct,
}: {
  score: number;
  q1WeightPct: number;
  q2WeightPct: number;
}) {
  const clamped = Math.min(100, Math.max(0, score));
  const r = 80;
  const cx = 100;
  const cy = 100;
  const circumference = Math.PI * r;
  const filled = (clamped / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 200 115" className="w-full max-w-xs">
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={CHART.q1Track}
          strokeWidth={18}
          strokeLinecap="round"
        />
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={CHART.q1}
          strokeWidth={18}
          strokeLinecap="round"
          strokeDasharray={`${filled} ${circumference - filled}`}
        />
        <text
          x={cx}
          y={cy - 14}
          textAnchor="middle"
          className="font-display"
          fontSize="40"
          fontWeight="800"
          fill={CHART.textPrimary}
        >
          {clamped.toFixed(1)}
        </text>
        <text
          x={cx}
          y={cy + 8}
          textAnchor="middle"
          fontSize="13"
          fill={CHART.textSecondary}
        >
          out of 100
        </text>
      </svg>
      <span className="font-display text-lg font-bold text-safari-800 -mt-2">
        Memory BrainScore
      </span>
      <span className="text-xs text-safari-600 text-center max-w-[260px] mt-1">
        Round 1 counts for {q1WeightPct}% of this score, Round 2 for{" "}
        {q2WeightPct}% — Round 1 matters more because it's the baseline
        memory test.
      </span>
    </div>
  );
}
