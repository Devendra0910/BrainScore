const BLUE = "#2563EB";
const TRACK = "#E2E8F0";
const TEXT_PRIMARY = "#0b0b0b";
const TEXT_MUTED = "#64748b";

/** Horizontal bar chart: one domain score (0-10) per row. Single series —
 * magnitude only, no identity to encode — so one hue, direct-labeled, no
 * legend needed. */
export function DomainBarChart({
  data,
}: {
  data: { label: string; score: number; maxScore: number }[];
}) {
  const trackWidth = 180;

  return (
    <div className="flex flex-col gap-3 w-full">
      {data.map((d) => {
        const width = Math.max(4, (d.score / d.maxScore) * trackWidth);
        return (
          <div key={d.label} className="flex items-center gap-2">
            <div className="w-36 sm:w-44 shrink-0 text-right text-xs sm:text-sm font-display font-bold text-stone-700">
              {d.label}
            </div>
            <svg
              viewBox={`0 0 ${trackWidth + 40} 20`}
              className="flex-1"
              style={{ maxWidth: trackWidth + 40 }}
              role="img"
              aria-label={`${d.label}: ${d.score} out of ${d.maxScore}`}
            >
              <rect x={0} y={2} width={trackWidth} height={16} rx={8} fill={TRACK} />
              <rect x={0} y={2} width={width} height={16} rx={8} fill={BLUE} />
              <text x={width + 6} y={15} fontSize="12" fontWeight="700" fill={TEXT_PRIMARY}>
                {d.score}/{d.maxScore}
              </text>
            </svg>
          </div>
        );
      })}
      <p className="text-[11px] text-center mt-1" style={{ color: TEXT_MUTED }}>
        Higher = more often observed by the parent/caregiver
      </p>
    </div>
  );
}
