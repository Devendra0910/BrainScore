const ORANGE = "#EA580C";
const TRACK = "#F0E6DC";
const TEXT_PRIMARY = "#0b0b0b";
const TEXT_MUTED = "#898781";

export interface SubdomainDatum {
  label: string;
  scorePercent: number;
  attempted: number;
  total: number;
}

/** Horizontal bars for the three scored cognitive subdomains (spec section 10). */
export function SubdomainChart({ data }: { data: SubdomainDatum[] }) {
  const maxTrack = 180;
  return (
    <div className="flex flex-col gap-3 w-full">
      {data.map((d) => {
        const width = Math.max(4, (d.scorePercent / 100) * maxTrack);
        return (
          <div key={d.label} className="flex items-center gap-2">
            <div className="w-28 shrink-0 text-right text-xs font-display font-bold text-stone-700">{d.label}</div>
            <svg viewBox={`0 0 ${maxTrack + 70} 16`} className="flex-1" style={{ maxWidth: maxTrack + 70 }}>
              <rect x={0} y={1} width={maxTrack} height={14} rx={7} fill={TRACK} />
              <rect x={0} y={1} width={width} height={14} rx={7} fill={ORANGE} />
              <text x={width + 6} y={12} fontSize="10" fontWeight="700" fill={TEXT_PRIMARY}>
                {d.scorePercent.toFixed(0)}%
              </text>
            </svg>
            <span className="text-[10px] text-stone-400 w-16 shrink-0" style={{ color: TEXT_MUTED }}>
              {d.attempted}/{d.total} seen
            </span>
          </div>
        );
      })}
    </div>
  );
}
