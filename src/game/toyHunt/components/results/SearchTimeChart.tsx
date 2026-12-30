const ORANGE = "#EA580C";
const TRACK = "#F0E6DC";
const TEXT_PRIMARY = "#0b0b0b";
const TEXT_MUTED = "#898781";

/** Horizontal bar chart: search time (seconds) for each completed level/grid size. */
export function SearchTimeChart({
  data,
}: {
  data: { level: number; rows: number; cols: number; seconds: number | null }[];
}) {
  const completed = data.filter((d) => d.seconds !== null) as {
    level: number;
    rows: number;
    cols: number;
    seconds: number;
  }[];
  const maxSeconds = Math.max(1, ...completed.map((d) => d.seconds));
  const maxTrack = 180;

  if (completed.length === 0) {
    return (
      <p className="text-sm text-stone-500 text-center">
        No levels were completed long enough to record search time.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2 w-full">
      {completed.map((d) => {
        const width = Math.max(4, (d.seconds / maxSeconds) * maxTrack);
        return (
          <div key={d.level} className="flex items-center gap-2">
            <div className="w-20 shrink-0 text-right text-xs font-display font-bold text-stone-700">
              Level {d.level}
              <div className="text-[10px] font-normal text-stone-400">
                {d.rows}×{d.cols}
              </div>
            </div>
            <svg
              viewBox={`0 0 ${maxTrack + 50} 18`}
              className="flex-1"
              style={{ maxWidth: maxTrack + 50 }}
            >
              <rect x={0} y={1} width={maxTrack} height={16} rx={8} fill={TRACK} />
              <rect x={0} y={1} width={width} height={16} rx={8} fill={ORANGE} />
              <text
                x={width + 6}
                y={13}
                fontSize="11"
                fontWeight="700"
                fill={TEXT_PRIMARY}
              >
                {d.seconds.toFixed(1)}s
              </text>
            </svg>
          </div>
        );
      })}
      <p className="text-[11px] text-center mt-1" style={{ color: TEXT_MUTED }}>
        Time spent searching at each grid size (correct levels only)
      </p>
    </div>
  );
}
